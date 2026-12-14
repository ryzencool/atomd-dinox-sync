# Large data

A plugin's JS heap is 64 MB. What is bigger stays native and JS gets only
what it shows (API 1.38):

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
  extensions, 1 GB at most.

Each path is relative to the folder and stays in it. The calls are
declared like the rest (`"atomd.data.*"`, `"atomd.db.*"`); a download's
host must also be in `network.hosts`.
