# Runtime

- One engine per plugin that is on. It starts when first used (Activation),
  or with atomd for `onStartup`, and stops when turned off, on Reload, or
  when atomd quits.
- The environment is the desktop's. `process.dataDir` (also the default
  `cwd` of child processes) is `<data>/atomd/plugin-data/<id>`. It is this
  device's: caches, indexes, downloads, state. It never syncs, so keep what
  should follow the user to their other devices in `synced` settings.
- Limits: heap 64 MB, 500 ms per call, 5 s to load, 20 000 nodes. Async
  work (a child process, `fetch`) isn't counted, only JS running.
- `host.params` includes `api: 2`, `apiVersion` (the host's API level, e.g. `"2.0"`), `pluginId` and `vault`.
  Use `apiVersion` to detect the host's API level. `locale` gives the app's language as a BCP 47 tag
  (`en-US`, `zh-CN`, `zh-TW`) and `theme` gives `{mode: "light" | "dark", id}`
  with an empty `id` for atomd's own theme. `atomd.app.changed` reports changes
  to the locale or theme.
- Where it runs is NSH's, not atomd's: `platform` from `"nsh"` (`name`,
  `os`, `version`, `idiom`, `desktop`), in the background and in panels
  alike. `"atomd"` reads it under Obsidian's names (`Platform.isPhone`,
  `isTablet`, `isIosApp`, `isMacOS`…; Platforms, below).
- `console.*` goes to atomd's log.
- A plugin's components part runs inside atomd's own engine instead, on
  the desktop (Components, below); its calls are the plugin's, as above.
