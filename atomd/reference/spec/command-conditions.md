# Command conditions

A command's `when` is a condition over context keys, decided by
atomd itself whenever quick open or a menu is shown or the hotkey is
pressed:

```json
{ "id": "resize", "title": "Resize image", "when": "menu == 'file' && (fileExtension == 'png' || fileExtension == 'jpg')" }
{ "id": "wrap", "title": "Wrap in callout", "when": "hasSelection && !mobile" }
{ "id": "stop", "title": "Stop recording", "when": "context.recording" }
```

`&&`, `||`, `!`, `==`, `!=`, parentheses; values are keys, `'text'` or
`"text"`, numbers, `true`, `false`, `null`. A key alone is true unless it
is `false`, `null`, `0`, `""` or not set. A `when` that doesn't parse (or
is longer than 500 characters) makes the manifest invalid.

| Key | Value |
|---|---|
| `menu` | `palette` (quick open, a hotkey, the ribbon), `editor`, `file`, `files`, `tab`, `canvas`, `new`, `block`, `header` or `pdf` |
| `canvasTarget`, `canvasNodeType` | in a `canvas` menu: what it was opened on, `board`, `node` or `edge`, and the node's `type` (`text`, `file`, `link`, `group`); `null` elsewhere. `filePath` and the other file keys are the board's |
| `pdfTarget` | on the bar over a PDF's page (`pdf` menu): `words` (words chosen) or `region` (a region framed); `null` elsewhere. `filePath` and the other file keys are the PDF's |
| `leafView` | in a `tab` menu and the note header's buttons: what the tab or page shows: `markdown`, `table`, `code`, `empty`, a panel (`core:backlinks`) or a plugin's view (`<plugin>:<view>`); `null` elsewhere. A note's tab also sets `filePath` and the other file keys |
| `platform`, `mobile` | `macos`, `windows`, `linux`, `ios`, `android`; whether a phone or tablet |
| `documentOpen`, `documentPath`, `documentName`, `documentFolder` | the open document, of any kind (a Markdown file, a table, a canvas, a code file, a UI spec, a plugin's document view): whether there is one, its vault path, its name without its extension, its folder (`""`: the root). The last three are `null` for a document that is no file |
| `documentExtension` | the open document's file extension, as `fileExtension` (lowercase, without `.`): `md`, `table`, `canvas`; `null` when no document is open or it is no file. `documentExtension == 'md'`: a Markdown file is open |
| `hasSelection` | text is selected (in the editor's menu: where it was opened; elsewhere: in the open note) |
| `filePath`, `fileName`, `fileExtension`, `isFolder` | in a `file` menu: the row's vault path, name, extension (lowercase, without `.`; `""` for a folder), whether a folder; in a `new` menu its folder, in the header its file; `null` elsewhere |
| `fileCount` | Number of selected rows in a `files` menu, including folders. `null` elsewhere. |
| `editorFocused` | the note editor has the focus (always, deciding an `editor` key) |
| `blockType` | the open note's block at the cursor: as `editor.getSelection`'s `block`: `text`, `h1`…`h5`, `bullet`, `ordered`, `todo`, `code`, `quote`; in a `block` menu, the block it was opened on |
| `inList`, `listDepth` | the cursor is in a list item (a task's too), and how many deep |
| `inCode`, `inTable` | the cursor is in a code block, a table |
| `lineEmpty`, `atLineStart`, `atLineEnd` | the cursor's block is empty; the cursor is at its start, its end |
| `context.<key>` | what the plugin set with `atomd.commands.setContext` |

`atomd.commands.setContext {key, value}` sets one of the plugin's own context keys
(letters, digits, `_`, `-`, `.`; at most 64 keys) to a string (at most
1 KB), number or boolean; `null` takes it away. A plugin with commands may
call it without declaring it. Its keys go when it stops.

Unlike Obsidian's `checkCallback`, which runs plugin code each time a menu
opens, a condition is data: a plugin runs in its own engine and is reached
asynchronously, so asking it would make every menu wait on it. Each
condition is parsed once; deciding it reads only what atomd holds in
memory (no file, no plugin), so menus open as fast with plugins as
without.
