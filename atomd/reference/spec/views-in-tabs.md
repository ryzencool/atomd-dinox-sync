# Views in tabs

A plugin's page in the center, as Obsidian's `registerView` (a Kanban
board, a graph, a calendar): a tab like a note's, which splits, moves
between groups, closes and reopens (⌘⇧T) and comes back after a restart.
The design is `docs/workspace.md` (Plugin views).

A view draws one of two ways, set by `kind`. A page of the plugin's own (a
reader, a shelf, a board, a dashboard: its own navigation, a header that
stays while the rest scrolls) is a panel, `kind: "app"` (Panels, below).
A piece of atomd's UI (a list in the sidebar, a view beside the note that
follows it) is atomd's elements, returned by `view.render(id)` (Views, below),
which is what a view without `kind` is. `placement`, `lifecycle` and
`role` say where it goes and how long it lives, not how it draws.

`contributes.views`: at most 8, `[{id, title, icon?, singleton?,
placement?, lifecycle?, for?, extensions?, role?, kind?, entry?}]` (`kind`, `entry`:
Panels, below).

| Field | |
|---|---|
| `id` | `[a-z0-9-]+`, once per plugin. Its tabs' view type is `plugin:<plugin>/<id>` |
| `title`, `icon` | The tab's title and icon (Views, below) until the plugin names the tab |
| `singleton` | At most one tab: opening it again focuses that tab |
| `placement` | Where it opens: `tab` (the default: the center, after the focused tab), or the dock on an edge: `left`, `right`, `bottom`. A dock is made for it when there is none, beside the center, as Obsidian's sidebars; the user resizes and drags its tabs as any other, and it goes when its last tab closes. A tab in a closed dock opens it when focused. Where each tab is comes back after a restart |
| `extensions` | File extensions it opens, as Obsidian's `registerExtensions` (`["kanban"]`: at most 20, each 1 to 16 lowercase letters and digits, without `.`, once in the plugin). While the plugin is on, the sidebar lists those files (with the view's icon) and opening one (a click, a link, quick open) opens it in a tab of this view, one tab per file, with state `{path}`. Not atomd's own `md`, `markdown`, `table`. Two plugins claiming one extension: the first one on wins. A view that opens files is a tab per file: not `singleton`, not a `panel`, placed `tab`, else the manifest is refused. Read and write the file with `vault.read` / `vault.write` (`text` for text, `encoding: "base64"` / `data` for bytes; below, Files) |
| `role` | What focusing its tab means: `document`, it becomes the current document (`lastDocument` of `workspace.get`, `document` of `workspace.getContext`), as a note does; or `companion`, it leaves the current document as it was (a chat, a panel about the open note). By default `document` for a view with `extensions`, else `companion`. Only atomd's own documents (notes, tables, canvases, code) are ever the document of `atomd.editor.read` and the `editor.*` events. Or `home`: the vault's **home page**, which the user makes whatever they like with the plugin's TSX (`kind: "app"`). The ribbon's top button (there while a plugin that is on has one) opens it in a pinned tab in the main area, or focuses it: one tab (as `singleton`), placed `tab`, not a `panel`, opening no `extensions`, else the manifest is refused. With several, the first plugin's is shown. Or `modal`: a panel (`kind: "app"`) shown only in a modal, `atomd.dialog.show {view}` (Modals), never in a tab: not placed, not a `panel`, opening no `extensions` |
| `drops` | What may be dropped on its tabs from atomd: `file` (notes, canvases, images…; the files selected in the sidebar when the one dragged is among them) and `folder`. While one is dragged, atomd marks where it lands (lit under the pointer) and, on release, sends `atomd.view.action {view, leaf, id: "", action: "drop", value: {kind, paths, x, y}}` (vault paths; `x`, `y` in the tab) to the background and its panels (below, Drops) |
| `lifecycle` | How long its tab lives: `tab` (the default), opened and closed as any; or `panel`, a fixed panel (`docs/workspace.md`, Fixed panels): one tab in its dock, there while the plugin is on, drawn as its icon alone, which the user hides and shows again but can't close. A `panel` is a `singleton` placed `left`, `right` or `bottom`, else the manifest is refused. `view.open` shows it where it is (shown again if hidden); `view.close` leaves it. A plugin that waits to be used starts once its panel shows, not when the dock holds it. To follow the open note, as atomd's panels do, a panel listens for `atomd.editor.fileChanged` (sent at start and on each switch) and `atomd.editor.edited`: no flag of its own. The user may unfix it in Settings (then it is an ordinary tab) |
| `for` | A `panel`'s documents: the view types (`markdown`, `table`, `canvas`, `code`, `ui`, or a plugin's `plugin:<id>/<view>`, its own or another's) of the documents it goes beside. Its tab is in its dock only while the document focused last (`lastDocument`) is one of them, as atomd's own are (an outline beside notes, a card library beside boards); otherwise it is left out, as a hidden panel is, and comes back where it was. None (the default): beside any document, and none. Only a `panel` has it; a view type twice, or one that is not a document's, is refused. Each kind of document gets back the panels shown when the user left it |

A plugin with views gets, without declaring them, `atomd.view.render` and:

| Name | Data | Result |
|---|---|---|
| `atomd.view.open` | `{view, state?, focus?, placement?}` | `{leaf}`: opens its view `view` in a new tab where the user last put one of its kind (a drag, the tab menu's "Move to"), else where the view's `placement` puts it, with `state` (default `{}`); `focus: false` opens it in the background. `placement` puts this one elsewhere: `tab`, `split` (a new group to the right of the focused one), `left`, `right`, `bottom`. A `singleton` view already open is focused (unless `focus: false`) and its tab returned. Rejects a view it doesn't have, a state over 64 KB, and a 33rd tab of its own. On the phone the view shows where it goes there (Views, On the phone), whatever `placement` says; `focus: false` only makes its leaf |
| `atomd.view.close` | `{leaf}` | `null`. Closes its tab as the tab's × does: ⌘⇧T reopens it, with its state |
| `atomd.view.list` | | `[{leaf, view, title, visible, focused}]`: its tabs. `visible`: the tab its group shows |
| `atomd.view.setState` | `{leaf, state}` | `null` (posting is enough). What the tab keeps to come back (JSON, at most 64 KB). A tab opened on a file (`extensions`) keeps that file's `path` in it, whatever is set |
| `atomd.view.setTitle` | `{leaf, title?, icon?}` | `null`. The tab's title (at most 200 characters) and icon |
| `atomd.view.setContext` | `{leaf, context}` | `null`. What the tab shows, for `atomd.workspace.getContext`: an object of at most 16 KB as JSON, `{title?, file?, selection?: {kind, label, text?}, data?}` by convention (`selection.text` is plain text an agent can read; `data` is for plugins that know the view), or `null` to forget it. Kept in memory only: send it again on `atomd.view.opened` |
| `atomd.view.popOut` | `{leaf, onTop?}` | `null` once one of its tabs is in a window of its own (desktop; `ERR_UNSUPPORTED` elsewhere); with `onTop` kept above other apps' windows, which atomd asks the user first, once (`ERR_ACCESS_DENIED` when they say no). Granted with its views (docs/workspace.md, Keep on top) |
| `atomd.view.move` | `{leaf, placement}` | `null`. Moves its tab to `tab` (the main area), `left`, `right` or `bottom`, as the tab menu's "Move to" does; its kind opens there next. A fixed panel moves between docks only. Another plugin's tab, or a note's, only for a plugin that may call `atomd.workspace.apply` |
| `atomd.view.render` | `{leaf, content}` | what the tab shows: `content` (`actions`, `spec`, `footer`, `follow`; Views, below). The actions go in a bar at the tab's top |

Every call naming a `leaf` that isn't one of its tabs is rejected.

Events:

| Name | Data | When |
|---|---|---|
| `atomd.app.uriOpened` | `{action, query, url}` | an external link addressed to this plugin |
| `atomd.view.opened` | `{leaf, view, state}` | one of its tabs needs drawing: it opened (by the plugin, the ribbon, ⌘⇧T, or the workspace read at launch), or the plugin (re)started with the tab open |
| `atomd.view.closed` | `{leaf}` | the tab closed: forget it |
| `atomd.view.renamed` | `{leaf, path, from}` | the file a tab of an `extensions` view shows moved from `from` to `path` (it, or its folder, was renamed); its `state.path` is `path` now |
| `atomd.view.action` | `{view, leaf, id, action, value}` | a control in the tab was used; `view` is the view's id. `action: "drop"`: files or a folder dropped on it (`drops`) |

**State is pushed, not pulled.** atomd never asks a plugin for its state:
it keeps the last `setState` in the workspace and saves it with it. So a
tab survives its plugin being slow, stopped, reloaded or turned off: while
the plugin is off (or no longer declares the view) the tab says so and keeps
its state, and when it runs again it hears `atomd.view.opened` with that
state. Build the whole view from `state` alone, as Obsidian's `setState`.

Cost: a tab's page is drawn from what was rendered, and is drawn again only
when that changes; naming a tab redraws only its tab. atomd compares the set
of plugin tabs (not every workspace change) to send `open` and `close`.
