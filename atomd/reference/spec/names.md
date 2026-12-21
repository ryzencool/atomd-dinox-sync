# Names

Every name is `atomd.<area>.<name>`. The area is what it works on: `vault`
(files), `editor` (the open document), `workspace` (tabs and splits), `view`
(its own tabs), `panel`, `dialog`, `menu`, `toast`, `statusBar`, `toolbar`,
`block`, `commands`, `settings`, `storage`, `db`, `data`, `canvas`, `pdf`,
`review`, `pins`, `plugins`, `schedules`, `notifications`, `voice`,
`recording`, `audio`, `ai`, `agent` (atomd's agent), `chat` (agents of its
own in chats), `app`, `spec`, `sync`, `export`, `link`, `suggest`, `ui`
(what it draws in notes). A collection's area is plural (`commands`,
`plugins`, `schedules`, `notifications`), a single thing's is not.

- **Calls** are verbs: `read`, `write`, `edit`, `create`, `delete`,
  `rename` for files; `add`, `update`, `delete`, `move` for things in a
  file (`vault.addRow`, `pdf.updateMark`); `query` for a page of what
  matches (`vault.queryFiles`), `list` for a short whole list
  (`schedules.list`); `get` and `set` for values; `show` and `close` for
  what appears and goes (`dialog.show`, `notifications.close`).
- **Events** say what happened, in the past tense (`vault.changed`,
  `editor.markPressed`, `notifications.pressed`, `schedules.due`), or are a
  piece of a stream (`ai.delta`, `voice.partial`).
- **Requests**: atomd asks the plugin and waits (`editor.willPaste`,
  `editor.willSave`, `sync.request`, `export.run`, `export.block`,
  `link.preview`, `suggest.query`, `agent.hook`, `plugins.request`). Each
  comes as an event with a `seq`; the plugin answers with a call of the
  same name and that `seq`. Declaring the name in `capabilities.host` lets
  it both hear and answer.

The SDK mirrors this: `vault.read(path)` calls `atomd.vault.read`,
`vault.onChanged(fn)` hears `atomd.vault.changed`, and a request's handler
returns its answer (`editor.onWillPaste(fn)`).
