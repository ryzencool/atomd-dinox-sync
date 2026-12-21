# manifest.json

```json
{
  "id": "codex-agent",
  "name": "Codex Agent",
  "version": "0.4.0",
  "description": "Chat with the open note.",
  "author": "atomd",
  "api": 2,
  "minAtomdVersion": "1.0.0",
  "platforms": ["desktop"],
  "icon": "icon.png",
  "authorUrl": "https://example.com",
  "fundingUrl": "https://example.com/sponsor",
  "repo": "owner/codex-agent",
  "contributes": {
    "views": [{ "id": "chat", "title": "Codex", "icon": "sparkles", "singleton": true, "placement": "right", "lifecycle": "panel" }],
    "commands": [
      { "id": "codex.ask", "title": "Ask Codex about this note" },
      { "id": "codex.explain", "title": "Explain with Codex" }
    ],
    "keybindings": [{ "key": "mod+shift+k", "command": "codex.ask" }],
    "menus": { "editor": ["codex.explain"], "file": ["codex.ask"] },
    "codeBlocks": [{ "language": "chart" }],
    "ribbon": [
      { "id": "chat", "icon": "sparkles", "title": "Codex", "view": "chat" },
      { "id": "ask", "icon": "icons/ask.svg", "title": "Ask Codex", "command": "codex.ask" }
    ],
    "settings": [
      { "key": "model", "type": "select", "title": "Model",
        "options": [{ "value": "fast", "label": "Fast" }, { "value": "best", "label": "Best" }] },
      { "key": "token", "type": "secret", "title": "API token", "placeholder": "sk-…" }
    ]
  }
}
```

- `id`: the plugin id, `^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$`, the source of
  truth. It is the folder's name, and the NSH app id is
  `dev.atomd.plugin.<id>`.
- `version`: the package's `app.version`.
- The optional `minApi` sets the minimum plugin API level, such as `"2.1"`.
  The form `"2.1.0"` is also accepted. The major must be `2`. atomd
  refuses to install, update or load a plugin that needs a higher API level.
- The optional `minAtomdVersion` sets the minimum atomd app release.
  atomd checks it against the running app's version and checks `minApi`
  independently. Settings shows why the plugin could not be installed or loaded.
- `authorUrl`, `fundingUrl`, `repo` (GitHub `owner/name`): optional, only
  shown.
- `icon` (optional): the plugin's logo, a path in its folder (and
  so in its package). A PNG, JPEG or WebP, checked by its bytes, or an SVG
  that loads and runs nothing (no scripts, `<image>`, `<use>`, `url()`),
  at most 256 KB. Make it square, 256×256 or larger; atomd rounds its
  corners as an app icon's, so leave its own square. Settings shows it on
  the plugin's card and in its dialog, and the community plugins show it
  before it is installed (the registry entry's `icon` names the same path
  in the repo). A plugin without one, or whose logo can't be read, shows
  the first letter of its name on a color of its own (the reason in
  Settings); it loads either way. An older atomd ignores the field.
- `platforms` (optional): where it runs, any of `macos`, `windows`,
  `linux`, `ios`, `android` and the groups `desktop` (the first three) and
  `mobile` (the last two). Without it, everywhere. An empty list or an
  unknown name skips the plugin, with the reason in Settings. An older
  atomd ignores the field.
- `activation` (optional): when the engine starts. See Activation.
