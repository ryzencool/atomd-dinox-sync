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

Not yet: widgets (a chip or button inside the text) wait on NSH
(longbridge/nsh#2557), and a mark has no tooltip.
