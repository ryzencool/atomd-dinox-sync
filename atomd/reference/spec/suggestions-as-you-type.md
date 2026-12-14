# Suggestions as you type

A list under the caret as the user types after a trigger, as Obsidian's
`EditorSuggest` (`@` for people or dates, `::` for properties, `:` for
emoji). atomd's own `/`, `[[` and `#` menus work the same way.

`contributes.suggest` (API 1.6): at most 4, `[{id, trigger, spaces?,
startOfLine?}]`.

| Field | |
|---|---|
| `id` | `[a-z0-9-]+`, once per plugin |
| `trigger` | 1 to 3 characters, no letters, digits or spaces, not atomd's (`/`, `[[`, `#`, or one starting or started by them). It matches at the line's start or after a space, not in code. Of two plugins with the same trigger, the first (Settings' order) has it |
| `spaces` | The query may hold spaces (it ends at the line's end) |
| `startOfLine` | Only at the start of a line |

atomd finds the trigger itself, as the user types: nothing waits on the
plugin. Each time the query (the text after the trigger) changes, the
plugin hears `atomd.suggest.query {suggest, query, seq, path}` and answers
by calling (or posting) `atomd.suggest.items {seq, items}`, granted with
`contributes.suggest`:

| Item field | |
|---|---|
| `label` | The row's text (at most 200 characters) |
| `detail`, `icon` | Its hint on the right, its icon (Views, below) |
| `insert` | What replaces the trigger and the query (default `label`; `""` removes them) |
| `id` | Sent back when picked |

At most 50 items. Only the items of the latest query are taken: an answer
to an older `seq` is dropped, so a slow plugin never shows a stale list. The
list keeps the previous items while the plugin answers, so it doesn't
flicker as the user types, and shows only once items came (none: no list).
↑↓ move, Enter or Tab picks, Esc closes. A pick is inserted by atomd (one
undo step), then the plugin hears `atomd.suggest.select {suggest, query,
item, label, path}`; to do more (a link, a block), it edits through
`editor.replaceRange` as usual.

Cost: moving the caret sends nothing; one event per change of the query.
Plugins turned on take their triggers to the notes opened afterwards.
