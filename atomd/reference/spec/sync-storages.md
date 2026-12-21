# Sync storages

`contributes.storages` keeps a vault's synced data somewhere
atomd doesn't reach by itself: OneDrive, Google Drive, a company's own
service. Settings → Sync lists each storage after S3, WebDAV and iCloud
Drive; the user picks it and a folder name, as for the others. Sign-in
and keys are the plugin's own business: its settings (a `secret` setting,
below, Settings storage), never sync's form.

```json
"storages": [{ "id": "onedrive", "title": "OneDrive", "description": "Microsoft 365, personal or work" }]
```

A storage is the store sync's engine needs and nothing more: keys of
`/`-separated ASCII letters, digits, `.`, `-` and `_`, each holding bytes.
Sync writes only encrypted data (the passphrase never reaches a plugin),
so a storage holds no note a plugin could read. Each request is an event:

```js
host.on("atomd.sync.request", async ({ seq, storage, op, key, prefix, data }) => {
  // op: "get" | "put" | "delete" | "size" | "list" | "folders"
  await host.call("atomd.sync.request", { seq, ... });
});
```

| `op` | Given | Answer with |
|---|---|---|
| `get` | `key` | `data`: the value in base64, `null` when there is none |
| `put` | `key`, `data` (base64) | `{}` once the whole value is stored. Readers see the old value or the new, never a part: write to another name and rename, or use the service's atomic upload |
| `delete` | `key` | `{}`. A key that isn't there is no error |
| `size` | `key` | `size`: its bytes, `null` when there is none |
| `list` | `prefix` (ends in `/`, or is empty) | `entries: [{key, size, modified?}]`: every key under `prefix`, in folders within it too; `modified` in ms since 1970 |
| `folders` | `prefix` | `folders`: the names of the folders right under `prefix`, so sync finds vaults kept side by side |

- Keys arrive with the folder the user typed in front (`atomd/Notes/...`);
  keep them as they are.
- A value is 8 MB at most. Sync asks several things at once: answer each
  `seq` in any order.
- Something went wrong: answer `error: {kind, message, retryAfter?}`.
  `kind` tells sync what to do: `transient` (a timeout, a reset, a 5xx)
  and `busy` (asked too often; `retryAfter` in seconds) are tried again;
  `unavailable` (not readable yet), `auth` (sign-in refused: the user is
  told to look at the plugin's settings), `quota` (out of space) and
  `permanent` are not.
- No answer in 60 s counts as `transient`. A plugin that stops (turned
  off, Reload) fails what it was asked, to be asked again once it runs.
  One that is off makes sync stop with why, until it is on again.
- Requests start a plugin that waits to be used. They come to the plugin
  of the first window open; the command line's `atomd sync` has no plugins
  and can't use such a storage.
- `atomd.sync.request` is granted only by name: declare it in
  `capabilities.json`. The answer's `fetch`es need the `network`
  capability for the service's hosts.
