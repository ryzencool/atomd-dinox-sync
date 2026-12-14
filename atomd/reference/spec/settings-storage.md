# Settings storage

A plugin keeps two kinds of things, apart:

| | What | Where | Syncs |
|---|---|---|---|
| Settings, `scope: "device"` (default) | Options that belong to this machine: paths, a local server's port | `<config>/plugin-settings/<id>.json`, readable by the user only | No |
| Settings, `scope: "synced"` | Preferences that should be the same everywhere: a word goal, a template | the vault's `.atomd/settings.json`, under `plugins.<id>` | Yes, with the vault, merged key by key (`docs/settings.md`) |
| `secret` settings | Tokens, passwords | as `device` | Never: a `secret` declared `synced` makes the manifest invalid |
| `process.dataDir` | Caches, indexes, state | `<data>/atomd/plugin-data/<id>/` | Never |

`atomd.settings.get` and `.set` work the same for both scopes. When another
device changes a `synced` setting, the plugin gets `atomd.settings.changed`
after the sync round, as when the user changes it in Settings. Settings marks
those options "Same on all your devices that sync this vault".

A `synced` setting that has no value in the vault yet reads what this device
kept before (a setting that used to be `device`), then the default. A device
whose Settings → Sync → **Sync settings** is off keeps all of them itself, as
`device`.

Both kinds stay when the plugin is uninstalled. A host below API 1.3
ignores `scope` and keeps every setting on the device.

atomd's own settings are described in `docs/settings.md`.

Names are lowercase-dotted. A new name is a new capability, so plugins
written for API 1 never gain access silently (a prefix covers new names,
subject to the name-only permissions above).
