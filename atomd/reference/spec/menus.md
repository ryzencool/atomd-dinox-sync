# Menus

A menu entry may be an object, and a plugin may have
submenus:

```json
"commands": [
  { "id": "copy-link", "title": "Copy link" },
  { "id": "move", "title": "Move…" },
  { "id": "split", "title": "Split here", "when": "leafView == 'markdown'" }
],
"submenus": [{ "id": "move-to", "title": "Move to", "icon": "folder" }],
"menus": {
  "file": ["copy-link", { "submenu": "move-to", "group": "move" }],
  "files": ["move"],
  "tab": [{ "command": "split", "icon": "list" }],
  "move-to": ["move"]
}
```

- An entry is a command id, `{command, icon?, group?}` or `{submenu,
  group?}`. `icon` is the row's icon (none without it).
  Entries of a new `group` come after a separator; each plugin's entries
  are apart from atomd's and other plugins'.
- `submenus`: `[{id, title, icon?}]`, at most 20; `id` is lowercase
  letters, digits and `-`. `menus.<id>` holds its entries. Submenus nest
  at most three deep. A submenu with nothing to show isn't shown.
- At most 50 entries in a menu. An entry naming something the plugin
  doesn't declare makes the manifest invalid.

The `file` menu is for one row in the file tree. `menus.files`
contributes to the menu for two or more selected rows. It sets `fileCount`
for `when` conditions and sends the selected vault paths in
`context.paths` of `atomd.commands.invoked`.

There is no right click on a phone, so the same entries show where the
phone keeps such things: `file` and `header` ones in the open note's ⋯;
those and the `editor` ones under **This note** in the ☰ sheet; `file`
ones also when a row is held in the files; and with text selected, a key at the start of
the bar over the keyboard raises the `editor` ones. `when` and the
command's `context` are the same as on the desktop.

`menus.canvas` adds to a whiteboard's right-click menu, on the
board, a node or an edge (`canvasTarget`). `atomd.commands.invoked`'s context is
`{menu: "canvas", path, canvas: {target, id, ids, x, y}}`: the board's
vault path, what was clicked (`id` `null` on the board), everything
selected (`ids`: a right click on a selection keeps it) and where, in the
board's coordinates (where a new card would go). With `atomd.canvas.read`
and `apply` a command can grow a mind map from a card, lay out a section,
or put a note's outline on the board.

Three more places take entries:

- `menus.tab` also shows in the note header's "…" menu, with the same
  context as the note's tab menu.
- `menus.new` adds to the new menu (the sidebar's "+"). `filePath` is the
  folder a new file goes in, with `isFolder` true; the context is
  `{menu: "new", folder}`, the folder's vault path (`""`: the root). A
  command makes a file there: a meeting note from a template, a board, a
  table.
- `menus.block` adds to a block's handle menu in the note. `blockType` is
  the block's kind; the context is `{menu: "block", path, block: {type,
  from, to, text}}`: the note, the block's kind, its range in the editor
  (the positions `editor.getSelection` and `editor.edit` use) and its plain text. A command can
  translate a paragraph, turn a list into a table or send the block to
  another note.
- `menus.header` puts buttons in the note header, left of its "…": each
  entry a command with its icon (the entry's `icon`, else the plugin's),
  its title the tooltip. Submenus don't show there. `when` sees the file keys
  and `leafView` (`markdown`, `table` or `code`, as on its tab's menu) and
  draws again as plugins set their context keys. The context
  is `{menu: "header", path}`. A reading-mode switch, a share button or a
  summary of the note fits here.

`menus.pdf` puts buttons on the bar over words chosen or a
region framed on a PDF's page (its own tab, or a page on a board), after
atomd's: each entry a command with its icon (none without one), its
title the tooltip; submenus don't show there. `pdfTarget` says which.
The context is `{menu: "pdf", path, pdf: {page, text, region, rects}}`:
the PDF, its page (from 1), the words (`""` for a region), the region
and the words' lines in the page's space (`[x1, y1, x2, y2]`, points, y
up, as `#rect=` writes it). A command can translate or explain the
words, make a flashcard of them or look a term up; `atomd.pdf.addMark`
marks them.

Items that change (recent folders, open chats, accounts) are set ahead,
not asked for as the menu opens: `atomd.menu.setItems {submenu, items}`
puts `[{id, title, icon?, checked?, disabled?}]` (at most 100) at the end
of one of its submenus, after a separator, until set again or the plugin
stops. `checked` shows a check (`false`: a choice not made). Choosing one
sends `atomd.menu.selected {submenu, id, context}`. Commands' `when`
conditions still decide which commands show. So opening a menu reads
only atomd's memory and never waits on a plugin, as Obsidian's
`file-menu` event, which runs plugin code on every opening, would.
