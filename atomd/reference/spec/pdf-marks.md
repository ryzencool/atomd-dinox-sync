# PDF marks

A PDF's marks (highlights, underlines, regions, lines drawn, the comments
on them) are kept in a Markdown file beside it, `book.pdf.annotations.md`
(one list item each). A plugin may read and write that file as any, but
`atomd.pdf.*` read and write it as atomd does, so no plugin parses its
lines and each write changes only the lines of the mark it is about
:

- `atomd.pdf.readMarks {path}` answers `{path, hash, marks}`, each mark `{id,
  page, place, kind, color, text, region, comment, link}`: `place`
  `words`, `region` or `ink`; `kind` `highlight` or `underline`; `color`
  `""` (yellow), `"1"`…`"6"` (red, orange, yellow, green, cyan, purple)
  or `#rrggbb`; `text` the words as the page has them; `region` around a
  region or a line, in the page's space; `comment` the words written on
  it; `link` a wikilink target opening the PDF at it
  (`book.pdf#page=3&ann=<id>`).
- `atomd.pdf.addMark` marks words (`text`: found on the page, spaces and
  line ends aside; refused when they aren't there) or a region; `kind`,
  `color` and `comment` as above. `atomd.pdf.updateMark` changes what it is
  given; `atomd.pdf.deleteMark` removes a mark and its comment.
- Writes take `ifHash` (the `hash` read) and are refused when the file
  changed since. An open PDF shows them at once.

Uses: send highlights to Readwise or a reference manager; sum a book's
highlights up as a note; import marks from Zotero.

`contributes.markFormats` are ways to copy words or marks, no code: the
bar's copy (over words chosen, a region framed or a mark picked) then
offers a menu, a plain copy first.

```json
"markFormats": [{
  "id": "callout",
  "title": "Obsidian callout",
  "template": "> [!quote|{{color}}] [[{{link}}|p. {{page}}]]\n> {{text}}\n\n{{comment}}"
}]
```

A template says `{{text}}` (the words; `""` for a region), `{{comment}}`,
`{{link}}` (a link target: to the mark, else to the page or region),
`{{page}}`, `{{color}}` (`yellow`, `red`… as Obsidian's callouts name
them; `#rrggbb` as it is) and `{{file}}` (the PDF's name), nothing else.
A value of several lines after a quote's `> ` keeps it on each line. At
most 8 formats, a template at most 2000 bytes.
