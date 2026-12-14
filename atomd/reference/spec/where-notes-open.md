# Where notes open

`contributes.openPolicy` (API 1.15; `docs/workspace.md`, `openPolicy`) says
where a plain click on a note opens it, and how many tabs a group of the
center keeps:

```json
"openPolicy": { "click": "newTab", "maxTabsPerGroup": 8, "closeOldest": true }
```

- `click`: `here` (the default: the focused tab, as atomd does), `newTab`,
  `newTabBackground` or `split`. ⌘-click and ⌘⌥-click keep their meaning.
- `maxTabsPerGroup` (1–100) with `closeOldest`: when a note opens and its
  group holds more, the tabs focused least recently close, as their × does
  (⌘⇧T reopens them). Never a pinned tab, a fixed panel or the one opened.

atomd applies it in Rust, so a click never waits on the plugin, which needn't
be running. It counts only for a plugin that is on and declares
`atomd.workspace.apply` by name; when several do, the first in the plugin
list. Not on the phone. Rules that need code react to
`atomd.workspace.changed` and call `atomd.workspace.apply`.
