# Running commands

A plugin may run atomd's commands and other plugins' (API 1.29), as
Obsidian's `app.commands.executeCommandById`. Declare `atomd.commands.list`
(or `atomd.commands.*`) to see them, and `atomd.commands.run` by name to
run them.

Ids are `atomd:<name>` for atomd's own and `<plugin>:<command>` for a
plugin's (its id in `contributes.commands`):

| Id | Does (key) |
|---|---|
| `atomd:new-note` | a new note in the current folder (⌘N) |
| `atomd:new-folder` | a new folder (⌘⇧O) |
| `atomd:quick-open` | shows or hides quick open (⌘J, ⌘P, ⌘O) |
| `atomd:toggle-sidebar` | shows or hides the sidebar (⌘\\) |
| `atomd:settings` | opens Settings (⌘,) |
| `atomd:new-tab`, `atomd:close-tab`, `atomd:reopen-tab` | ⌘T, ⌘W, ⌘⇧T |
| `atomd:next-tab`, `atomd:previous-tab` | ⌃Tab, ⌃⇧Tab |
| `atomd:go-back`, `atomd:go-forward` | ⌘⌥←, ⌘⌥→ |
| `atomd:save` | saves the open note as ⌘S does (plugins hearing Save first) |
| `atomd:editor-bold`, `-italic`, `-strike`, `-highlight`, `-code`, `-link`, `-wikilink`, `-equation`, `-footnote`, `-indent`, `-outdent`, `-undo`, `-redo` | the formatting toolbar's items, on the open note's selection |
| `atomd:editor-table-add-row`, `-add-column`, `-delete-row`, `-delete-column`, `atomd:editor-table-delete` | the table bar's items, while the cursor is in a table |
| `atomd:rename-note` | puts the caret in the open note's title, its name selected: Return renames the file |
| `atomd:editor-block-<kind>` | turns the block into `<kind>`: `text`, `h1`…, the lists, `quote`, `code`… (as the toolbar's Turn into) |
| `atomd:new-database` | opens 新建数据库 for the current folder: its name, and whether the folder's notes are the rows |
| `atomd:delete-note`, `atomd:copy-path`, `atomd:show-in-finder`, `atomd:open-to-the-right` | the open note's More menu |
| `atomd:reveal-in-sidebar`, `atomd:collapse-folders` | the sidebar shows the open note; closes every folder |

```ts
const all = await host.call("atomd.commands.list");
await host.call("atomd.commands.run", { id: "atomd:new-note" });
await host.call("atomd.commands.run", { id: "tasks:toggle-done" });
```

- A plugin's command runs as from quick open: the plugin hears
  `atomd.command` with the open note as context, and is activated first
  if it isn't running. `run` answers `false` without running it when its
  `when` doesn't hold (`list` says so in `available`).
- atomd's commands run just after the call answers: one may close the tab
  the caller's view is in.
- atomd's commands too have an `available`: the editor's and the open
  note's need a note open, the table's the cursor in a table. `run`
  answers `false` without running one that isn't; quick open (⌘P) lists
  only those that are.
- `run` rejects an id it doesn't know, and a plugin that is off.
- The list is atomd's commands on desktop; on the phone it holds the
  plugins' only.
