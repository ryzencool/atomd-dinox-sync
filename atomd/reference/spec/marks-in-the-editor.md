# Marks in the editor

A plugin marks text and lines of an open note: a spell checker underlines
words, a linter tints a line, a search lights up what it found (API 1.16).
The marks are data, kept by the editor, so drawing never waits on the
plugin; they only change how text looks, never the file.

```js
const { version, blocks } = await host.call('atomd.editor.textblocks', { path });
const marks = [];
for (const b of blocks) {
  for (const m of b.text.matchAll(/\bteh\b/g)) {
    marks.push({ from: b.from + m.index, to: b.from + m.index + 3,
                 style: { underline: 'wavy', underlineColor: 'destructive' } });
  }
}
await host.call('atomd.editor.decorate', { path, set: 'spelling', version, marks });
```

- A mark is `{from, to, style}` over a range, or `{from, line: true,
  style}` on the line (text block) holding `from`.
- A range's `style`: `color`, `background`, `underline` (`solid`, `wavy`,
  `dotted`, `dashed`) with `underlineColor`, `strike`, `bold`, `italic`,
  `faded`. A line's: `background`, `border` (a bar on its left), `faded`.
  Colors are theme tokens: `primary`, `destructive`, `success`, `link`,
  `marker`, `muted-foreground`, so they follow the theme.
- `version` is the one `textblocks` or `editor.selection` answered. The
  user may type while the plugin works: marks sent against an older
  version are moved through the edits since, as the editor moves its own
  (up to 200 edits back, else `ERR_STALE`). After that they move with each
  edit; a range deleted goes.
- Each `set` replaces the last one of that name, so a plugin redraws one
  kind of mark (`spelling`) without the others. Marks go when the note
  closes and when the plugin stops; they aren't saved.
- Listen for `atomd.editor.edited` to mark again after the user pauses.

Marks that a pattern finds need no code at all: `contributes.editorMarks`
(at most 32) are matched by atomd, block by block as the user types, in
every open note, whether or not the plugin runs:

```json
"editorMarks": [
  { "id": "todo", "pattern": "\\bTODO\\b", "style": { "color": "destructive", "bold": true } },
  { "id": "question", "pattern": "^\\?\\?", "line": true, "style": { "background": "marker" } }
]
```

- `pattern`: a regular expression, as Rust's `regex` reads it (no
  look-around or backreferences, so matching takes linear time), up to
  300 characters; one that matches empty text is refused. `flags`: `i`
  for case-insensitive.
- It is matched in each text block's text, not in code blocks or inline
  code. `line: true` marks the whole line (text block) holding a match.
- `style` is `editor.decorate`'s. A manifest with a bad pattern or style
  is refused, with the reason in Settings.
- No permission: the plugin never sees the text this way.

#### Syntax of a plugin's own

A mark can stand for syntax of the plugin's own, `{{issue:123}}` or
`@ana`, drawn as a chip that hides what it is written with, and pressed
(API 1.69). The note keeps the text as written; atomd draws it, as it
draws `#tags`, so a note reads the same on a device without the plugin.

```json
"editorMarks": [{
  "id": "issue",
  "pattern": "\\{\\{issue:(?<n>\\d+)\\}\\}",
  "show": "n",
  "icon": "●",
  "style": { "color": "link", "chip": true },
  "press": true
}]
```

- `show`: a named group of `pattern`. While the caret and the selection
  are outside the match, only the group's text shows and the rest is
  hidden; as the caret comes in (or to its edge), the whole match shows,
  to be edited as text. Not with `line`.
- `icon`: one character (a symbol, `●`, `★`, `✓`) drawn in place of the
  match's first hidden character, so the group must not start the match.
  Needs `show`. A character of two UTF-16 units (most emoji) is refused
  for now.
- `style.chip`: a rounded box tinted in the style's `color` (or its
  `background`), at the theme's corners, as a tag is drawn. Also for
  `editor.decorate`.
- `press`: a press on the mark, while it is drawn as a chip, sends
  `atomd.editor.markPress {id, key, path, version, from, to, text, groups}`
  to the plugin, started first if it waits (`onEditorMark:<id>`); the
  caret stays where it was. `groups` holds the pattern's named groups;
  `from`/`to` are where it is at `version`: give both to
  `atomd.editor.transaction` and a press turns `{{todo}}` into `{{done}}`
  as one undo step, moved through what the user typed meanwhile. `key` is
  the same for the same mark and text. The mark's `id` is then 1 to 32 of
  a-z, 0-9, -. In the SDK: `onMarkPress(id, fn)` and `replaceMark(press,
  text)`.
- Marks that hide text never overlap: over the same text the leftmost
  wins, then the longest, then the plugin whose id sorts first, then the
  first in its manifest; the same on every device.
- A field of `editorMarks` this atomd doesn't know is refused: name the
  atomd you need (`minAtomdVersion`).

Not yet: a label of the plugin's in place of the text, a picture for the
icon, and a tooltip wait on NSH placing a view in the text
(longbridge/nsh#2557); `docs/editor-marks.md` says how they will come,
without changing what is above.
