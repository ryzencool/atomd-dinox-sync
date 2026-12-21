# Vault changes

`atomd.vault.changed` comes from atomd's vault index: after each batch it
writes (a save, a new file, a rename, Delete, a plugin's `vault.*` call,
a sync round, another app's edit as the system's file watcher reports
it), one event with every file and folder the batch changed, sent once
the batch is committed, so a query run when it comes sees the change.
So:

- Every change atomd knows of is sent, the plugin's own included (they
  echo: a plugin that renamed a file hears `renamed` too, after its call
  has answered).
- `modified` follows the file, not the typing: the open note's edits are
  `atomd.editor.edited`'s; its `modified` comes when it is saved.
- A move is `renamed` only when it is certain (one file or folder with
  that name and size left one path and came at another in the batch);
  otherwise it comes as `deleted` and `created`. A folder moved is
  `renamed` with `folder: true`, and so is each file in it.
- Over 10,000 changes at once (the first index, a rebuild) come as
  `{changes: [], all: true}`: query again what matters.
- `links: true` says links may lead elsewhere now (files came or went),
  or that the first index just completed: read again what you resolved.
- Paths are from the vault's root, as everywhere. Only plugins that may
  call `atomd.vault.queryFiles` hear it; while none listens, nothing is sent.
