# Large data

A plugin's JS heap is 64 MB. What is bigger stays native and JS gets only
what it shows:

- `atomd.data.download` streams a file to its own folder (`${dataDir}`,
  also what `fs` reaches), checked against `sha256` when given.
- `atomd.data.unzip` unpacks a zip there.
- `atomd.data.pick` shows the system's open dialog and copies
  the files the user picks there, under their own names (a second file of
  one name gets a number), answering their paths in the folder. Picking is
  the user's consent: the plugin needs no `fs` grant outside its folder
  and never learns where the files were. On iOS and Android it is the
  system's document picker. `null` when the user cancels.
- `vault.create`, `vault.write` and `vault.attach` take `from`, a file of
  the folder, instead of `data`: what was downloaded, unpacked or picked
  goes into the vault without passing through JS.

```ts
const picked = await host.call("atomd.data.pick", {
  to: "import", filters: [{ name: "ZIP", extensions: ["zip"] }],
}, { timeout: 0 });
if (picked) {
  await host.call("atomd.data.unzip", { from: picked[0].path, to: "import/x" });
  const { markdown } = await host.call("atomd.vault.attach", {
    to: "Inbox.md", name: "a.png", from: "import/x/file/a.png",
  });
}
```

A dialog waits for the user, so call `data.pick` with `{timeout: 0}`
(Dialogs, below).
- `atomd.db.*` keep SQLite databases there, `<dataDir>/<db>.sqlite`. SQL's
  `readfile(path)` reads a file of the folder, so a JSON file becomes a
  table without passing through JS:
  `INSERT INTO words SELECT key, value FROM json_each(readfile('dict/a.json'))`.
  A database reaches no other file: no `ATTACH`, no `VACUUM INTO`, no
  loadable extensions, 1 GB at most.
- `scope: "vault"` gives each vault databases of its own,
  `<dataDir>/vaults/<vault key>/<db>.sqlite`: what a plugin keeps about a
  vault's files (an index, vectors) stays with that vault when the user
  has several. They are this device's and never sync, unlike
  `storage.*`'s `vault` scope; a plugin builds them again on each device.
  `readfile` still reads the plugin's folder. The default, `device`, is
  the one database of every vault.

#### Vectors

The databases have sqlite-vec v0.1.9 built in (its
[documentation](https://alexgarcia.xyz/sqlite-vec/)): the `vec0` table,
whose `MATCH` finds the nearest vectors, and the `vec_*` functions
(`vec_distance_cosine`, `vec_distance_l2`, `vec_f32`, `vec_int8`,
`vec_bit`, `vec_quantize_int8`, `vec_quantize_binary`, `vec_normalize`,
`vec_slice`, `vec_each`, `vec_version`…). The ones that read files
(`vec_npy_each`, `vec_npy_file`) are left out. A vector is a JSON list as a
parameter, as `ai.embed` gives it; full-text search (FTS5) is there too, so
one query can join both:

```ts
const db = (sql: string, params?: unknown[]) =>
  host.call("atomd.db.exec", { scope: "vault", sql, params });
await db(`CREATE VIRTUAL TABLE IF NOT EXISTS chunks USING vec0(
  id TEXT PRIMARY KEY, embedding float[1536], file TEXT, +text TEXT)`);

// A file changed: its rows go, its pieces come in again.
const { vectors } = await host.call("atomd.ai.embed", { input: texts });
await db("DELETE FROM chunks WHERE file = ?", [file]);
await host.call("atomd.db.batch", {
  scope: "vault", sql: "INSERT INTO chunks VALUES (?, ?, ?, ?)",
  rows: texts.map((t, i) => [ids[i], vectors[i], file, t]),
});

const [q] = (await host.call("atomd.ai.embed", { input: question })).vectors;
const { rows } = await host.call("atomd.db.query", {
  scope: "vault",
  sql: `SELECT id, file, text, distance FROM chunks
        WHERE embedding MATCH ? AND k = 10 ORDER BY distance`,
  params: [q],
});
```

- `vec0` searches every row (no approximate index): fast enough for
  tens of thousands of vectors of a few hundred numbers; ask `ai.embed`
  for fewer `dimensions`, or keep `int8[]` / `bit[]` vectors, for more.
- Metadata columns (`file TEXT` above, 16 at most) filter in `MATCH` with
  `=`, `!=`, `<`, `<=`, `>`, `>=` and `IN`; auxiliary columns (`+text`)
  are only returned. A row's vector finds its neighbours without leaving
  SQLite: `MATCH (SELECT embedding FROM chunks WHERE id = ?)`.
- On normalized vectors (OpenAI's, Gemini's) cosine and L2 order alike,
  and L2, `vec0`'s default, is the fast one on ARM.
- A `vec0` table takes no `INSERT OR REPLACE`: delete the rows, then
  insert them (`UPDATE` changes one in place).
- Vectors of two models don't compare: keep the `model` `ai.embed`
  answers, and build the table again when it changes.
- Selected, a vector comes back as `{base64}` (its bytes); `vec_to_json`
  gives it as a list.

Each path is relative to the folder and stays in it. The calls are
declared like the rest (`"atomd.data.*"`, `"atomd.db.*"`); a download's
host must also be in `network.hosts`.
