# Exporters

A plugin that declares `contributes.exporters` makes files of other kinds
from notes: HTML, EPUB, a Word document, a page laid out for a mailing
list.

```json
"exporters": [{ "id": "html", "title": "HTML", "extension": "html", "mime": "text/html" }]
```

Each shows as **Export as HTML…** beside Export to PDF (the note's "…"
menu, Export and print) and in the command palette, for Markdown notes,
while the plugin is on:

1. atomd writes what the editor holds to the note's file, then asks where
   to save (`<note>.html`).
2. It sends `atomd.export.run {seq, exporter, path}` (`path` the note's,
   from the vault's root), starting the plugin if it waits to be used
   (`onExport:<id>`).
3. The plugin reads the note (`atomd.vault.read`, declared as any read)
   and answers `atomd.export.run {seq, data}` (the file, base64), `{seq,
   from}` (a file of its own folder, copied as it is: the way for large
   files) or `{seq, error}` (said to the user).
4. atomd writes it where the user said and says so. A file is 200 MB at
   most; an answer that doesn't come in 60 seconds, or a plugin that
   stops, fails the export.

The manifest grants `atomd.export.run`; the file goes only where the user
picked, the plugin never learns where.
