# Platforms

A plugin runs on the platforms its manifest lists, less the phones when it
declares `process` (iOS lets no app start programs; Android none it
ships): a plugin that runs `codex` is desktop only whatever it lists. So
`platforms` is for what the capabilities don't show, such as a view made
for a wide window, or a plugin only tried on some.

Where it doesn't run, a plugin is still listed in Settings → Plugins with
a tag ("Desktop only", "Phone only", or the platforms) and why ("Runs
programs on a computer (codex), which iOS doesn't allow"; "Made for macOS,
Windows, Linux: not available on iOS"). It can't be turned on there. One
that is on (from an older atomd, later from another device) stays on but
idle: it isn't started, and its commands, menus, sidebar and hotkeys are
left out. The registry's list may carry the manifest's `platforms`, so a
plugin made for other platforms shows why instead of an Install button;
installing checks the release's manifest and package again and refuses
one that doesn't run here.

In debug builds `ATOMD_PLATFORM` (`ios`, `android`…) makes atomd check
plugins as on that platform, to test the phone's rules on a desktop.

Contributions are data atomd knows without running the plugin: the
sidebar's header, the commands in quick open, its menu items, hotkeys and
settings. atomd checks them when it finds the plugin; one that doesn't make
sense (a setting of an unknown type, a key used twice, a select without
options, a default of the wrong type, a menu naming something that isn't one
of its commands, a code block language that isn't one or comes twice) skips
the plugin with the reason in Settings → Plugins.

- `keybindings` (optional, API 1.46): default keys for its commands,
  `{key, command, context?}` (Keys, below; `docs/keymap.md`). They are
  defaults: the user changes them in Settings → Hotkeys.
- `commands[].when` (optional, API 1.9): where the command is offered
  (below, Command conditions). Quick open and the menus leave it out, and
  its keys and ribbon button do nothing, while it doesn't hold.
- `menus` (optional): entries for the editor's right-click menu
  (`editor`), a note's or folder's menu in the file tree (`file`, the
  row's "…" or right-click) and a tab's menu (`tab`, API 1.18, also the
  note header's "…"), the new menu (`new`), a block's handle menu
  (`block`) and buttons in the note header (`header`), the last three API
  1.61 (below, Menus). They come after atomd's own items. An entry is a command id, or (API 1.18) an
  object; `submenus` adds submenus (below, Menus).
- `settings` (optional): `[{key, type, title, description?, default?,
  options?, caps?, placeholder?, scope?}]`, shown in Settings → Plugins → the plugin's
  **Options**. `scope` (API 1.3) is `device` (the default) or `synced`; a
  `secret` is always `device` (below, Settings storage). `type` is `string`, `number`, `boolean`, `select` (with
  `options: [{value, label}]`), `secret` (a string shown masked) or `model`
  (API 1.45: a menu of the models that do all of `caps`, from `tools`,
  `vision`, `reasoning`, `embed` (Settings → AI) or `stt`, `tts` and
  `listen` (Settings → Voice);
  its value is the model's reference, `<provider>/<model>`, `""` for the
  user's default of Settings → AI or Settings → Voice, the menu naming
  it, "Default (<model>)"; below, Voice). Without
  a `default` a value is `""`, `0`, `false` or the first option. A plugin
  that has settings may call `atomd.settings.get` and `atomd.settings.set`
  without declaring them.
- `settingsView` (optional, API 1.27): `{kind, entry?}`, a custom page under
  **Options** (below, Settings page).
- `codeBlocks` (optional, API 1.2): `[{language}]`, the fenced code blocks
  (```` ```chart ````) the plugin draws in notes (below, Code blocks). A
  `language` is lowercase `[a-z0-9][a-z0-9+#.-]*`, at most 32 long, once
  per plugin; it is matched with the fence's word in lowercase. atomd draws
  no fence language itself (`$$` formulas aren't fences), so none is
  reserved. It takes effect while the plugin runs and may call
  `atomd.ui.block`. When running plugins claim the same language, the first
  (by id) draws it; the others' row in Settings says so ("Code blocks
  `chart` are drawn by “…”, which comes first: this one's are ignored.").
- `embeds` (optional, API 1.27): `{extensions: ["xyz"]}`, file types it
  draws inside notes (below, Embeds).
- `attachments` (optional, API 1.67): `{extensions?: ["png"]}`, the files
  pasted, dropped or picked into notes it hears of (below, Attachments
  added). Up to 32 lowercase extensions without `.`; none, every file.
- `exporters` (optional, API 1.67): `[{id, title, extension, mime?}]`, the
  file types it exports notes as (below, Exporters). At most 8; `id`
  lowercase letters, digits and `-`, once per plugin; `extension` without
  the dot, lowercase letters and digits, at most 16, not `pdf` or `md`.
- `storages` (optional, API 1.67): `[{id, title, description?}]`, at most
  4, sync storages it keeps (below, Sync storages). An `id` is lowercase
  letters, digits and `-`. Settings → Sync offers each beside atomd's own
  while the plugin is on and may call `atomd.sync.reply`.
- `math` (optional, API 1.67): `{title?}`, it draws the formulas in notes
  (`$…$`, `$$…$$`) as pictures: Typst, AsciiMath, chemistry (below,
  Formulas). `title` (1 to 64 characters) names what formulas are written
  in. It takes effect while the plugin runs and may call `atomd.ui.math`;
  when several do, the first (by id) draws them and the others' row in
  Settings says so.
- `blocks` (optional, API 1.64): `[{id, title, surfaces, inputs, kind?,
  entry?, source?}]`, blocks placed in the vault, each bound to data where
  it is placed (below, Blocks). At most 32; `surfaces` `tableView` (a data
  table's view) and `note` (a note's fenced block, the fence's word its
  `id`). `kind: "app"` with an `entry` makes its table view a panel
  (below, Blocks, A block drawn by a panel).

- `toolbarItems`, `toolbarLayouts` (optional, API 1.3): its buttons in
  atomd's toolbars, and whole toolbar layouts (below, Toolbars).

- `themes` (optional, API 1.2): `[{id, name, path}]`, themes Settings →
  General → **Theme** offers while the plugin is on (below, Themes). An `id`
  is lowercase letters, digits and `-` (at most 64), once per plugin;
  `path` is a `.json` file inside the plugin.
