# Blocks of a file

`vault.readBlocks` gives a Markdown file split as atomd splits it (docs/blocks.md),
so a plugin doesn't parse Markdown itself:

```ts
let cursor = null;
do {
  const page = await host.call("atomd.vault.readBlocks", { path: "Ideas.md", cursor });
  for (const block of page.blocks) { /* block.kind, block.headings, block.text, block.hash */ }
  cursor = page.next;
} while (cursor);
```

- A list item is one block, and the items nested in it are its children.
  Outside lists, each paragraph, code block, quote, table and HTML block
  is a block. A heading is a block, and the blocks after it, up to the
  next heading of its level or above, are its children.
- `kind` is `heading` (with `level`), `paragraph`, `item`, `code`,
  `quote`, `table`, `html` or `footnote`. `index` is the block's place
  in the file, in document order; `parent` is the index of the block it
  is under, or `null`; `depth` counts the blocks above it.
- `headings` are the titles of the headings the block is under,
  outermost first, without `#`.
- `text` is the block's own text as written, the items nested in it left
  out. `from` and `to` are where it is in the file, in UTF-16 units as
  JavaScript counts; `line` is the line it starts on (0-based).
- `hash` is a hexadecimal digest of `text`, as `vault.read`'s `hash` is of
  the file: the same text gives the same hash, so a plugin that keeps
  results per block redoes only the blocks whose hash changed.
- `id` is the block's `^id` or `id::`, when it has one.
- The answer's `hash` is the file's, as `vault.read` gives it. A page
  holds at most `limit` blocks and about 4 MB. Pass `next` as `cursor`
  for the next page; `next` is `null` after the last. When the file
  changed since the first page, the cursor is refused with
  `ERR_CONFLICT`: start again.
- Only Markdown files (`.md`, `.markdown`) have blocks; any other file is
  refused. A file over 8 MB is refused too: read it with `vault.read`.
- A plugin that may call `vault.read` may call it, and so may one that
  declares `atomd.vault.readBlocks`.
