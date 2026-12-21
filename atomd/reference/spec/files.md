# Files

The file calls work on any file in the vault, notes and every other kind
alike, and run off the window's thread. Paths are vault-relative with
`/`; hidden folders and symbolic links out of the vault are refused.

```ts
const { text, hash } = await host.call("atomd.vault.read", { path: "Ideas.md" });
await host.call("atomd.vault.edit", { path: "Ideas.md", edits: [{ find: "teh", replace: "the" }], ifHash: hash });
const { data } = await host.call("atomd.vault.read", { path: "Images/cat.png", encoding: "base64" });
await host.call("atomd.vault.create", { path: "Export/today.json", text: "{}" });
```

- `vault.read` reads a file of at most 32 MB: `text` as UTF-8, refusing a
  file that isn't UTF-8, or with `encoding: "base64"` its bytes as `data`.
  An open note or table is read as the user sees it, unsaved edits
  included.
- `vault.create` and `vault.write` take the content as UTF-8 `text`,
  base64 `data` or `from`, a file of its own folder (`${dataDir}`,
  relative, as `data.unzip` takes it), at most 32 MB. `create` makes the
  file and its folders and rejects when it exists; `write` replaces a
  file that exists, atomically: it never shows half written. An open note
  is written through its editor, only the blocks that change, as one undo
  step; an open table through its view.
- `vault.edit` changes a text file in place: each `{find, replace}` must
  find its text exactly once, or nothing is written. An open note changes
  only in the blocks the edits touch, as one undo step, the rest of the
  file byte for byte; a closed file's text is replaced on disk.
- `vault.stat`: times are milliseconds since 1970 (`created` 0 where the
  system doesn't keep it).
- `vault.attach` writes base64 `data` as a new attachment of Markdown file
  `to`, in its attachment folder (`<Note>.assets/`), as atomd saves a
  pasted file: under `name` (cleaned), or a made-up name (`mime` giving
  the extension) when it says nothing (`image.png`); a name that is taken
  gets a number, an existing file is never replaced. `link` is the path
  from the note, encoded for Markdown; `markdown` the text to put in the
  note (`![](…)` for an image, `[name](…)` otherwise). It doesn't edit the
  note. The note must exist. With `from` instead of `data`, it copies
  that file of its own folder; a `name` that says nothing takes the
  file's extension.
- To list files, query them (`vault.queryFiles`, above, Querying files).

A read's `hash` is a stable hexadecimal digest of the file's content as
read (an open note's text with its unsaved edits). Pass it as `ifHash` to
`vault.write` or `vault.edit` to guard the change. For a closed file,
atomd serializes its own writes to it in the same process. After it
writes and syncs the temporary file, it re-reads and re-stats the target
just before renaming the temporary file over it. A failed hash check or a
change detected by the final check returns `ERR_CONFLICT` and leaves the
target untouched by that operation. An external writer racing between the
final check and the rename can still be overwritten. The SDK's
`vault.process(path, fn)` helper retries a conflict up to three times with
fresh text.

A folder rename requires a visible source and an unused destination in
the vault, outside the source subtree. A new spelling of the source
entry itself is also allowed. With link updates enabled, it
rewrites links into the moved tree and links from moved notes whose
relative destinations changed. Unreadable sources stop the move during
planning. Guarded closed-note rewrites use the same final check and
report conflicts with their affected paths. The command finishes after
the rewrites have been applied to open editors or written to closed notes.

Cost: reads and writes are one file each, and a write tells atomd the
vault changed once it is done.
