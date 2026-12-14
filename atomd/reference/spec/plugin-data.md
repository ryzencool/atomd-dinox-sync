# Plugin data

`atomd.storage.*` keeps a plugin's own data: keys (1 to 512 bytes) and
JSON values (at most 1 MB each), apart from every other plugin's and from
the notes. Every plugin has it, undeclared, on every platform. Two scopes:

| `scope` | Where | Syncs | Up to | For |
|---|---|---|---|---|
| `device` (default) | `<config>/plugin-storage/<id>.db` (SQLite) | No | 100 MB | caches, indexes, what belongs to this device |
| `vault` | `.atomd/plugin-data/<id>/data.json`, one key per line | Yes, with the vault | 8 MB | the user's data that should follow them: a board's cards, reading positions |

```ts
await host.call("atomd.storage.set", { scope: "vault", key: "card/42", value: { lane: "doing" } });
const { entries, next } = await host.call("atomd.storage.list", { scope: "vault", prefix: "card/", values: true });
await host.call("atomd.storage.batch", { scope: "vault", ops: [
  { op: "set", key: "card/43", value: { lane: "todo" } },
  { op: "delete", key: "card/41" },
] });
```

- When two devices both changed `vault` data, sync merges it key by key:
  a key changed on one side takes that change; changed on both, the newer
  file's value, whole (a value is never merged inside). So keep one thing
  per key (a card per key, not a board in one key): two devices then
  rarely touch the same key.
- When a sync round brings another device's changes, the plugin hears
  `atomd.storage.changed {scope: "vault", keys}` with the keys whose values
  changed; read them again.
- Writes are atomic per call (`batch` for several keys). `vault` data is
  kept in memory once read and written to the file a moment after a change
  (and when atomd quits); a value read right after it was set is the new
  one. A full scope refuses what would grow it; deleting always works.
- A `vault` file that isn't valid JSON (edited by hand) makes the calls
  reject with the reason, never overwrite it.
- Both stay when the plugin is uninstalled. Settings (below) are for
  options the user sets; storage is for what the plugin keeps.
