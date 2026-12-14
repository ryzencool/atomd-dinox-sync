# Command conditions

A command's `when` (API 1.9) is a condition over context keys, decided by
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
| `menu` | `palette` (quick open, a hotkey, the ribbon), `editor`, `file`, `files`, `tab`, `canvas`, `new`, `block` or `header` |
| `canvasTarget`, `canvasNodeType` | in a `canvas` menu (API 1.42): what it was opened on, `board`, `node` or `edge`, and the node's `type` (`text`, `file`, `link`, `group`); `null` elsewhere. `filePath` and the other file keys are the board's |
| `leafView` | in a `tab` menu and (API 1.61) the note header's buttons: what the tab or page shows: `note`, `empty`, a panel (`core:backlinks`) or a plugin's view (`<plugin>:<view>`); `null` elsewhere. A note's tab also sets `filePath` and the other file keys |
| `platform`, `mobile` | `macos`, `windows`, `linux`, `ios`, `android`; whether a phone or tablet |
| `noteOpen`, `notePath`, `noteName`, `noteFolder` | the open note: whether there is one, its vault path, its name without `.md`, its folder (`""`: the root) |
| `hasSelection` | text is selected (in the editor's menu: where it was opened; elsewhere: in the open note) |
| `filePath`, `fileName`, `fileExtension`, `isFolder` | in a `file` menu: the row's vault path, name, extension (lowercase, without `.`; `""` for a folder), whether a folder; in a `new` menu its folder, in the header its file (API 1.61); `null` elsewhere |
| `fileCount` | Number of selected rows in a `files` menu (API 1.26), including folders. `null` elsewhere. |
| `editorFocused` | the note editor has the focus (always, deciding an `editor` key) (API 1.24) |
| `blockType` | the open note's block at the cursor: as `editor.selection`'s `block`: `text`, `h1`…`h5`, `bullet`, `ordered`, `todo`, `code`, `quote` (API 1.24); in a `block` menu, the block it was opened on (API 1.61) |
| `inList`, `listDepth` | the cursor is in a list item (a task's too), and how many deep (API 1.24) |
| `inCode`, `inTable` | the cursor is in a code block, a table (API 1.24) |
| `lineEmpty`, `atLineStart`, `atLineEnd` | the cursor's block is empty; the cursor is at its start, its end (API 1.24) |
| `context.<key>` | what the plugin set with `atomd.context.set` |

`atomd.context.set {key, value}` sets one of the plugin's own context keys
(letters, digits, `_`, `-`, `.`; at most 64 keys) to a string (at most
1 KB), number or boolean; `null` takes it away. A plugin with commands may
call it without declaring it. Its keys go when it stops.

Unlike Obsidian's `checkCallback`, which runs plugin code each time a menu
opens, a condition is data: a plugin runs in its own engine and is reached
asynchronously, so asking it would make every menu wait on it. Each
condition is parsed once; deciding it reads only what atomd holds in
memory (no file, no plugin), so menus open as fast with plugins as
without.
