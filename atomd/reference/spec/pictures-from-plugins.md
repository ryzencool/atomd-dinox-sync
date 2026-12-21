# Pictures from plugins

A UI spec's `Image` (in a view, a code block, an embed, a dialog) and a
formula's picture (below, Formulas) take a picture the plugin made as a
`data:` URI, shown at once at the size its bytes say:

- `data:image/png;base64,…`, and JPEG, GIF and WebP the same way, at
  most 2 MB of picture;
- `data:image/svg+xml,…` (percent-encoded) or `data:image/svg+xml;base64,…`:
  an SVG that loads nothing and runs nothing. One holding a script,
  `foreignObject`, a style `@import` or an entity, or referring to anything
  outside it (`href`, `url(…)` other than `#id`, or a PNG, JPEG, GIF or
  WebP written into it as `data:`) is refused. Typst's, Graphviz's and
  Mermaid's SVGs refer to their own glyphs and clips, and pass. Its size is
  its `width` and `height` (units converted as a browser does), else its
  `viewBox`'s.

A picture that can't be shown is drawn as `image?`, and atomd logs why.
