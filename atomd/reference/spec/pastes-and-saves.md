# Pastes and saves

`contributes.editorPaste` (API 1.24) takes pastes into notes: a link pasted
becomes a titled link, an image URL uploaded, a table from a spreadsheet
tidied. It needs `atomd.editor.paste`, granted only by name: what the user
pastes is theirs.

```json
"editorPaste": { "pattern": "^https?://\\S+$", "drop": false }
```

- `pattern` (Rust's `regex`, `flags: "i"` for case-insensitive): the
  pasted text must match it; without one, every paste is the plugin's.
  `drop: true` takes text dropped into the note too.
- The first running plugin (by id) whose pattern matches takes the paste:
  atomd holds it and sends `atomd.editor.paste {seq, kind, path, text,
  from, to, version}`. Others paste as always, at once: a paste waits
  only when a plugin takes it.
- It answers `atomd.editor.paste {seq, text?, handled?}` within a second:
  `text` (Markdown: `[title](url)` goes in as a link) goes in instead of
  what was pasted, `handled: true` says it put
  in what it wanted itself, neither lets the paste in. Past the second (or
  when the plugin stops) the paste goes in as pasted. It goes where it was
  pasted, moved through what was typed meanwhile.
- Files pasted or dropped are attachments, as without plugins.

`contributes.willSave: true` (API 1.24) hears Save (the command, ⌘S) before
the note is saved: a linter's fixes, a timestamp updated. atomd sends
`atomd.editor.willSave {seq, path, version}` to each running plugin that
declared it, and saves once they all answered `atomd.editor.willSave
{seq}` (their edits made with `editor.transaction` first) or a second
passed. Saving on its own, as edits pause, never waits for plugins.

The sample's `atomd.ts` wraps both: `onPaste(fn)` answers with what `fn`
returns (a string, `true`, nothing), `onWillSave(fn)` once `fn` is done.
