# Blocks in exports

A note exported to PDF shows the code blocks a plugin draws (Code blocks,
Blocks) as the plugin gives them, a chart's picture where its code would
be. Before typesetting, atomd sends each plugin drawing some
of the note's blocks one `atomd.export.block {seq, items, path, format:
"pdf"}`; each item is `{key, kind: "code", language, source}` or `{key,
kind: "math", tex, display}` (formulas, from a plugin that draws them).
`key` is the same for the same note, kind, source and place among the
blocks alike.

It answers `atomd.export.block {seq, items: [{key, src?, text?}]}`, within
10 seconds: `src` a picture as a `data:` URI (PNG, JPEG, GIF, WebP or SVG,
8 MB at most), drawn no wider than the page; `text` set in the block's
place (a formula's in its line). Items it leaves out, a picture that
doesn't typeset, and every item when it doesn't answer, are drawn as
atomd draws them. Plugins that declare `codeBlocks` or `blocks` may answer
without declaring it.

```js
host.on("atomd.export.block", async ({ seq, items }) => {
  const drawn = items.filter((i) => i.kind === "code").map((i) => ({ key: i.key, src: toSvgDataUri(i.source) }));
  await host.call("atomd.export.block", { seq, items: drawn });
});
```

A block's `Image` may be a picture the plugin made (a diagram from
PlantUML or Graphviz, a chart): `src` a `data:` URI (below, Pictures from
plugins).
