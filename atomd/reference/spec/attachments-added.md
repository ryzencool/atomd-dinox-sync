# Attachments added

A plugin hears of the files the user adds to notes, after atomd added
them: an image host uploads them, a compressor makes a smaller
copy, a reader writes the text it finds in a picture under it. Declare
which files under `contributes`:

```json
"attachments": { "extensions": ["png", "jpg", "jpeg", "webp"] }
```

- Files pasted, dropped on the note or picked with Image (Audio or video)
  are saved and linked in the note as without plugins. Then each enabled
  plugin whose `attachments` lists one of their extensions (or lists
  none), and that may call `atomd.vault.read`, hears
  `atomd.vault.attached {to, files, source}` with those files only (`to`
  the file they were added to),
  vault paths from the root; a plugin waiting to be used starts
  (`vault.onAttached`). Nothing waits for it: the user goes on writing.
- Files plugins add (`vault.attach`, `vault.create`) are not announced.
- `atomd.vault.relink {path, from, to}` then changes where the note's links
  lead: every Markdown link, image, reference definition, wikilink and
  embed in note `path` that leads to file `from` (resolved as atomd
  resolves links, by name alone too) or to address `from` (as written)
  leads to `to`. To a file, a Markdown link is written relative to the
  note and keeps its `#fragment`; a wikilink stays one, its path from the
  vault's root. To an address, a wikilink or embed becomes Markdown, its
  alias the text (`![[a.png|300]]` → `![300](https://…)`, `[[a.pdf|Doc]]`
  → `[Doc](https://…)`), except in front matter, where it stays. An open
  note changes in its editor, as one undo step; a closed one on disk.
  `count` says how many changed (0: none led there). The files themselves
  are left as they are: delete one no note needs with `vault.delete`.

```js
import { vault } from "atomd";

vault.onAttached(async ({ note, files }) => {
  for (const f of files) {
    const { data } = await host.call("atomd.vault.read", { path: f.path, encoding: "base64" });
    const url = await upload(f.name, f.mime, data); // the plugin's own fetch
    await vault.relink(note, f.path, url);
    await host.call("atomd.vault.delete", { path: f.path });
  }
});
```
