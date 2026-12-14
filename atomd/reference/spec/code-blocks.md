# Code blocks

A plugin that declares `contributes.codeBlocks` and may call
`atomd.ui.block` draws those fenced code blocks in notes, as a formula is
shown typeset:

1. A note shows a code block of its language while the caret is outside it:
   atomd sends `atomd.codeblock.render` with the block's `key`, its
   `language` (lowercase), `source` (its code) and the note's `path`.
2. The plugin answers with `host.post("atomd.ui.block", {key, spec})`, any
   time later. `spec` is a UI spec as a sidebar's (Views); its
   buttons and inputs send `atomd.view.event` with `view: "block"` and the
   key.
3. atomd shows the spec in the block's card, in place of the code. A press
   on it (outside its controls) or its **Edit** tool (shown on hover)
   puts the caret in the code, which shows until the caret leaves it; then
   the block is drawn again, asked for again if its code changed. Nothing is
   asked while the caret is in the block, so typing in it asks once.

Until the plugin has drawn a block, and once it stops (turned off, Reload,
an error), the block shows its code as any code block, in color. A spec
refused (too big) leaves the code too.

`key` is a string the same for the same note path, language, source and
place among the note's blocks with that language and source (0 for the
first, 1 for a second identical block…): FNV-1a 64 of the four, in hex.
atomd keeps the last 256 bodies by key, so a note shown again, or scrolled
back to, isn't asked for again; a key changes when the source does (and
when the note is renamed). A plugin may post again for a key it drew to
update the block.
