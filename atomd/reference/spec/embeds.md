# Embeds

Declare `"embeds": { "extensions": ["xyz"] }` under `contributes` to draw
`![[board.xyz]]`, `![[board.xyz#section]]` or `![[board.xyz|Alias]]` in a note.
List up to 20 distinct extensions of 1–16 lowercase letters or digits.
atomd reserves `md`, `markdown`, `table` and its image extensions. The first
enabled plugin by ID wins each extension. Standard Markdown image links
use the editor's image node and retain their image behavior.

When the editor mounts a matching embed and resolves the file using its
attachment rules, the plugin gets `atomd.embed.render`. `path` (the
embedded file) and `in` (the file the embed sits in) are vault-relative paths with `/` separators. `subpath` is the text after
`#`, or `null`. Post `atomd.ui.block {key, spec}` with up to 500 elements
as for code blocks. Controls send `atomd.view.action {view: "block", key,
id, action, value}`. The manifest grants `atomd.ui.block` and the embed
render event. Declare `atomd.vault.read` if the renderer reads the file.

The card scrolls under its filename header. Pressing the header opens the
file in its registered view, when available. An unresolved embed stays a
link chip until a file of its name comes (atomd resolves it again when
one comes, goes or moves). A resolved embed awaiting its renderer shows a
quiet ellipsis. A file that is hidden, outside the vault, or linked by a
hidden name (a hidden symbolic link to a shown file) is never embedded.

Mounted copies of the same embed share a render. atomd keeps the 64 most
recently used unmounted entries by plugin, path and subpath. `in` is
the file that asked first: another file embedding the same file gets the
same render, so what a renderer draws must not depend on `in`. A file change or plugin stop invalidates the relevant entries.
The sample template's `onEmbed(fn)` posts the UI returned by `fn` as a spec.
