# Formulas

A plugin that declares `contributes.math` and may call `atomd.ui.math`
draws the formulas in notes in place of atomd's own typesetting (TeX by
RaTeX), as Obsidian's Typst Mate does:

```json
"math": { "title": "Typst" }
```

1. A note shows a formula: atomd sends `atomd.math.render` with its
   `key`, `tex` (the text between the `$` or `$$`, whatever it is written
   in), `display` (`true` for a `$$` block) and the note's `path`. While
   the formula's editor is open, nothing is asked; it is asked once the
   editor closes.
2. The plugin answers with `host.post("atomd.ui.math", {key, src, width,
   height, baseline?})`: `src` a picture (Pictures from plugins), `width`
   and `height` its size in em of the note's text (it follows the note's
   text size), `baseline` how far its foot goes below the line's baseline,
   in em (0 when not given). Or `{key, error}` when the formula has a
   mistake: the formula shows its text in red, `error` its tooltip.
3. Until it answers, the formula shows its text, faint. Once the plugin
   stops (turned off, Reload, an error), atomd typesets formulas again.

`key` is FNV-1a 64 of the formula's text and `display`, in hex: the same
formula is one picture wherever it is. atomd keeps the last 512 pictures
by key, so a formula shown again isn't asked for again. The SDK's
`math(fn)` (`atomd/ui`) answers with what `fn` returns:

```ts
import { math } from "atomd";

math(async ({ tex, display }) => {
  const svg = await compile(tex, display);       // the plugin's own compiler
  return { src: `data:image/svg+xml,${encodeURIComponent(svg.markup)}`,
           width: svg.width / 11, height: svg.height / 11, baseline: svg.depth / 11 };
});
```

In PDF export the same plugin draws them: it hears `atomd.export.block`
with items of `kind: "math"` (Blocks in exports). Formulas in the chat and
panels' Markdown are still typeset by atomd.
