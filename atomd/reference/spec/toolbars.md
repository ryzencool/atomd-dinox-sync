# Toolbars

atomd's toolbars are data. Each *surface* shows a *layout*, a list of item
ids (`|` a separator):

| Surface | Where | atomd's layout |
|---|---|---|
| `selection` | the bar over a text selection (desktop) | `atomd.turnInto`, `|`, `atomd.bold`, `atomd.strike`, `atomd.italic`, `atomd.link`, `atomd.code`, `atomd.equation`, `atomd.footnote`, `|`, `atomd.more` |
| `selection.more` | its More menu (rows: buttons only) | `atomd.search`, `atomd.searchWeb` |
| `table` | the bar over a table's selected cells (desktop) | `atomd.align`, `|`, `atomd.bold`, `atomd.strike`, `atomd.italic`, `atomd.code`, `|`, `atomd.deleteRow`, `atomd.deleteColumn`, `atomd.deleteTable` |
| `mobile.keyboard` | the phone's bar over the keyboard (no dropdowns) | `atomd.insert`, `atomd.undo`, `atomd.redo`, `|`, `atomd.heading`, `atomd.bold`, `atomd.block.todo`, `atomd.block.bullet`, `atomd.block.ordered`, `atomd.outdent`, `atomd.indent`, `atomd.wikilink`, `atomd.hideKeyboard` |
| `mobile.keypad` | the phone's keypad, in the keyboard's place (buttons only) | `atomd.toTop`, `atomd.block.image`, `atomd.video`, `atomd.audio`, `atomd.block.table`, `atomd.block.divider`, `|`, `atomd.toBottom`, `atomd.heading`, `atomd.bold`, `atomd.italic`, `atomd.strike`, `atomd.highlight`, `|`, `atomd.outdent`, `atomd.block.bullet`, `atomd.block.ordered`, `atomd.block.todo`, `atomd.block.quote`, `atomd.backspace`, `|`, `atomd.indent`, `atomd.link`, `atomd.wikilink`, `atomd.code`, `atomd.block.code`, `atomd.space`, `|`, `atomd.undo`, `atomd.block.math`, `atomd.footnote`, `atomd.block.properties`, `atomd.redo`, `atomd.return` |

atomd's items: `turnInto` (the block kind dropdown), `bold`, `strike`,
`italic`, `highlight`, `link`, `code`, `equation`, `footnote`, `more`,
`search`, `searchWeb`, `heading` (body → H1 → H2 → H3), `block.<kind>`
(`text`, `h1`…`h5`, `ordered`, `bullet`, `todo`, `code`, `quote`: turns
the block into it), `indent`, `outdent`, `undo`, `redo`, `insert` (the
slash menu), `wikilink` (`[[`), `align`, `vault.addRow`, `addColumn`,
`vault.deleteRow`, `deleteColumn`, `deleteTable`, `nextCell` (on into a new
row from the last cell), `alignColumn` (none → left → center → right),
`hideKeyboard`; and for the phone's keyboard and keypad only: the
`block.<kind>` that are inserted rather than turned into (`image`,
`table`, `divider`, `math`, `properties`…), `video`, `audio` (pick a
file), `toTop`, `toBottom` (the caret to the note's start or end),
`space`, `return`, `backspace` (typed as the keyboard's keys are); each
`atomd.<name>`. `turnInto` and `more` go on `selection` only, `align` on
`table` only.

Which layout a surface shows: the user's own (Settings → **Toolbar**:
moved, removed, added, separators; synced), else the one of the plugin
layout chosen there, else atomd's. The items of running plugins that the
layout doesn't name are added at its end (before More, Hide keyboard),
after a separator, unless the user removed them. An id of a plugin that
isn't running, or of nothing, is skipped.

`contributes.toolbarItems`: `[{id, type?, icon?, title, command?, run?,
when?, active?, items?, surfaces?, width?}]`. Its id in layouts is
`<plugin id>.<id>`; `id` is lowercase letters, digits and `-`.

- `type`: `button` (the default), `toggle` (the same; says it may show
  on), `menu` (a dropdown of `items`), `popover` (a view of its own under
  the button).
- `button`/`toggle` do one of:
  - `command`: one of its commands. Pressing sends `atomd.commands.invoked` with
    `context: {source: "toolbar", item, surface, path, from, to,
    selection?}` (`selection`: the selected text).
  - `run`: `{command, args?}`, an editor command atomd runs itself
    (Tiptap's catalog: `{"command": "toggleMark", "args": {"name":
    "highlight"}}`), no call to the plugin.
- `when`: a condition; the item shows only while it holds. `active`: a
  condition; the button shows on while it holds. Conditions are names
  joined by `!`, `&&`, `||` and parentheses: `selection` (text is
  selected), `selection.empty`, `selection.cells`, `focused`, `inTable`,
  `inCode`, `phone`, `desktop`, `composing`, `active.<mark or node>`
  (`active.bold`, `active.heading`), `block.<kind>` (`block.h1`). atomd
  reads them on every change of the editor, so they cost no call.
- `items` (a `menu`): ids, `|` separators. A bare id is one of its own;
  `atomd.<name>` and another plugin's `<plugin>.<item>` work too. Only
  buttons show (atomd's dropdowns, menus and popovers are skipped).
- `surfaces`: where it goes by itself (default `["selection"]`).
- `popover`: pressing opens a card under the button (`width` 160 to 480,
  default 300) and sends `atomd.toolbar.opened {item, context}`. The plugin
  renders it with `atomd.view.render {view: "popover:<id>", content: {spec}}`
  (a spec as Views'); its controls send `atomd.view.action` with that
  `view`. The selection bar stays while it is open, even with the focus in
  its input. It closes on a press outside, when the selection goes, when
  the plugin posts `atomd.toolbar.set {item, open: false}`, or when the
  plugin stops; then `atomd.toolbar.closed {item}`.

`atomd.toolbar.set {item, …}` changes an item while the plugin runs: `icon`,
`title`, `active` (over the `active` condition), `disabled`, `hidden`;
`null` takes a field back. It is forgotten when the plugin stops.

`contributes.toolbarLayouts`: `[{id, name, layouts: {<surface>: [ids]}, phone?, nav?}]`,
offered in Settings → Toolbar → **Layout** while the plugin is on. A
layout sets the surfaces it names; the others stay atomd's. Choosing one
drops the user's own changes (they start over from it). A plugin of
layouts (and themes) alone runs no code: no bundle, nothing to allow.

The editor API for what a button does:

- `atomd.editor.getSelection {path}`: `from`, `to` (positions in the
  document), `empty`, `text`, `markdown` (the selection as Markdown, in
  the note's style), `marks` (the marks on at the selection: `bold`,
  `italic`, `strike`, `code`, `link`, `highlight`…), `block` (the kind of
  block: `text`, `h1`, `bullet`…), `inTable`, `cells` (table cells are
  selected), `size` (the document's).
- `atomd.editor.runCommand {path, command, args?}`: any editor command.
- `atomd.editor.replaceRange {path, from, to, text}`: a range rewritten.

```json
"contributes": {
  "commands": [{ "id": "tr.translate", "title": "Translate" }],
  "toolbarItems": [
    { "id": "translate", "icon": "globe", "title": "Translate",
      "command": "tr.translate", "when": "selection && !inCode" },
    { "id": "mark", "type": "toggle", "icon": "highlight", "title": "Highlight",
      "run": { "command": "toggleMark", "args": { "name": "highlight" } },
      "active": "active.highlight" },
    { "id": "ai", "type": "menu", "icon": "sparkles", "title": "AI",
      "items": ["translate", "|", "atomd.search"] },
    { "id": "color", "type": "popover", "icon": "palette", "title": "Color" }
  ],
  "toolbarLayouts": [
    { "id": "writer", "name": "Writer",
      "layouts": { "selection": ["atomd.bold", "atomd.italic", "mark", "|", "ai", "atomd.more"] } }
  ]
}
```

`templates/atomd-sample-toolbar` is a plugin of one layout and no code.

#### Phone keyboard

The phone's bar over the keyboard and the panels its keys open in the
keyboard's place have a layout of their own, a tree rather than a
list: `toolbarLayouts[].phone`, and the user's in the `toolbar` setting's
`phone`.

```json
"phone": {
  "bar": [
    { "leading": ["panel:insert", "panel:format"],
      "center": [],
      "trailing": ["atomd.undo", "atomd.keyboard", "atomd.hideKeyboard"] }
  ],
  "panels": [
    { "id": "insert", "icon": "square-plus", "keys": ["@mobile.keypad"] },
    { "id": "format", "icon": "type", "title": "Format", "columns": 6, "keys": [
      { "id": "atomd.heading", "variants": ["atomd.block.h1", "atomd.block.h2", "atomd.block.text"] },
      "atomd.bold", "atomd.italic", "", "atomd.backspace", "|",
      "atomd.undo", "atomd.redo", { "id": "atomd.space", "span": 3, "tint": "fn" }, "atomd.return"
    ]}
  ]
}
```

- `bar`: one or two rows. A row is a list of keys (they scroll sideways),
  or `{leading, center, trailing, scroll?}`: keys at its start, middle
  and end; `scroll: true` makes the middle scroll, else it is centered.
- `panels`: grids `columns` wide (3 to 8, default 6), with `id`, `icon`
  (an icon's name) and `title` for the key that opens them. A row holds
  `columns` cells; `|` starts the next; more than five rows go on to pages
  swiped sideways.
- A key is an id, or `{id, span?, tint?, variants?}`: `span` cells wide
  (panels), `tint` `key` (white) or `fn` (gray), `variants` the ids a
  long press offers in a menu (a small ▾ says so).
- Besides items: `panel:<id>` opens that panel (again: the keyboard back;
  a bar of several panel keys works as tabs), `atomd.keyboard` brings the
  keyboard back, `@mobile.keyboard` / `@mobile.keypad` stand for that
  surface's layout as it is (the user's flat list, plugins' items
  included), `""` is an empty cell, `|` a separator in the bar.
- Without a `phone`, the bar is `@mobile.keyboard` (its Insert opening a
  panel of `@mobile.keypad`), so a flat layout keeps working. atomd's
  own trees are offered next to plugins' in Settings → Toolbar →
  **Layout**: Centered, Two rows, Tabs, Minimal.
- On Android the input method is put away while a panel is up (the
  field keeps the focus); space, return and backspace reach it as the
  input method's would.
- A panel's own keys (space, return, backspace, undo, redo, indent and
  outdent, the moves; and any key tinted `fn`) keep it up, to be pressed
  again and again. Any other key (a format, a heading, a list, an insert,
  a plugin's item) brings the keyboard back after it, the caret where it
  was, so writing goes on at once.

#### Phone navigation bar

The bar floating at the foot of the phone's home (and of the lists it
leads to) is a layout too: `toolbarLayouts[].nav`, and the user's in the
`toolbar` setting's `nav`, either a bar of its own or the key of the
preset it follows (`"atomd/daily"`, `"<plugin id>/<layout id>"`).

```json
"nav": {
  "leading": ["atomd.home", "atomd.daily", "atomd.menu"],
  "trailing": ["graph", "atomd.newNote"]
}
```

- `leading`: 1 to 3 keys in a capsule at the start; `trailing`: up to 2
  in a capsule at the end, the last on a filled disc (the main action).
  `atomd.menu` (the ☰ sheet, where the ribbon, Settings and the rest
  are) must be on it; a key is there once.
- A key names an action: atomd's, `atomd.home`, `menu`, `newNote`,
  `search`, `commands`, `chat` (a new chat with AI), `allNotes`, `tags`,
  `newFolder`, `settings`, `sync`, and the core plugins' ribbon buttons
  `daily`, `unique`, `random`; or a ribbon button
  (`contributes.ribbon`), its own by its short id, another plugin's as
  `<plugin>.<ribbon id>`. A key whose action is not there (its plugin
  off, sync not set up) is left out until it is.
- The same actions fill the ☰ sheet: what a plugin puts in its ribbon,
  the user can put on the bar. Settings → Toolbar → **Navigation bar**
  picks a layout (atomd's: default, Daily note, Simple; the plugins'),
  moves keys, removes them and adds any action to either side.
- atomd's own bar: `["atomd.home", "atomd.search", "atomd.menu"]`,
  `["atomd.chat", "atomd.newNote"]`. A note's page keeps its own bar
  (Related, search, ☰; AI). No plugin puts a key on a bar by itself:
  the user does.
