# Icon packs

An icon pack (API 1.12) replaces atomd's icons by name. It is a folder of
SVG files, `<name>.svg` replacing the icon `<name>`:

```json
"contributes": {
  "iconPacks": [{ "id": "thin", "name": "Thin", "path": "icons" }]
}
```

Settings → General → Icons offers atomd's own and the packs of the
plugins that are on; the one chosen is kept per device (`iconPack`:
`<plugin id>/<pack id>`). Every icon atomd draws by name follows it: the
window's, the editor's, and those plugins name (a ribbon button's `icon`,
an element's `icon`), so a plugin's buttons look like the rest. An icon
the pack leaves out is atomd's; a file whose name is not one of atomd's
is not read. When the pack's plugin is turned off, removed or no longer
gives it, atomd's icons are drawn, and the pack's come back when it is on
again. Changing the pack redraws the icons and nothing else.

Each file is an SVG document of at most 16 KB. Use a 24 px grid and
`currentColor` so it follows the theme. The built-in Kubai Line icons
use a 1.5 px stroke. [Icon credits and licenses](../crates/atomd-ui/assets/icons/README.md)

The SVG must be self-contained. A file holding `<script>`, `<image>`,
`<use>`, `<foreignObject>`, `javascript:`, `url(` or `@import` skips the
plugin, with the reason in Settings → Plugins.

Like a theme plugin, a plugin of icon packs alone runs no code: no
`bundle.js`, no `capabilities.json`, nothing to allow. A signed release
carries the files as package assets (so the signature covers them); a
development folder's are read from the folder, once, when it is found.

The names are the API, and they stay: later versions add names (drawn
with atomd's icon until a pack gives one) and never rename or remove one.

`align-center`, `align-left`, `align-right`, `arrow-down`, `arrow-down-line`, `arrow-left`, `arrow-right`, `arrow-up`, `arrow-up-line`, `backspace`, `barcode`, `bold`, `book`, `book-open`, `braces`, `brackets`, `calendar`, `case-sensitive`, `check`, `chevron-down`, `chevron-left`, `chevron-right`, `chevron-up`, `circle-alert`, `circle-check`, `clipboard`, `clock`, `close`, `cloud`, `code`, `code-block`, `col-minus`, `col-plus`, `color`, `columns`, `comment`, `connector`, `copy`, `corner-up-left`, `currency`, `cut`, `database`, `dice`, `divider`, `download`, `draw`, `edit`, `elbow`, `ellipsis`, `eraser`, `expand`, `eye`, `eye-off`, `file`, `file-text`, `filter`, `fit`, `folder`, `folder-plus`, `gauge`, `globe`, `grip`, `grip-v`, `h1`, `h2`, `h3`, `h4`, `h5`, `hand`, `hash`, `heading`, `height`, `highlight`, `highlighter`, `history`, `home`, `house`, `image`, `indent`, `info`, `inspect`, `italic`, `keyboard`, `languages`, `layout-grid`, `link`, `list`, `list-ordered`, `list-todo`, `list-tree`, `loader`, `mail`, `map-pin`, `math`, `menu`, `merge`, `mic`, `minus`, `more`, `music`, `note`, `note-plus`, `outdent`, `palette`, `panel-bottom`, `panel-left`, `panel-right`, `paperclip`, `paste`, `pause`, `pen`, `pen-line`, `phone`, `pin`, `play`, `plus`, `pointer`, `pop-out`, `printer`, `puzzle`, `quote`, `redo`, `refresh`, `return`, `ribbon`, `rotate`, `row-minus`, `row-plus`, `rows`, `scissors`, `search`, `section`, `select-many`, `select-one`, `send`, `server`, `settings`, `share`, `sidebar`, `sigma`, `sliders`, `smartphone`, `sort`, `space`, `sparkles`, `square`, `square-check`, `square-empty`, `square-pen`, `square-plus`, `star`, `stop`, `strike`, `strikethrough`, `superscript`, `table`, `tag`, `terminal`, `text`, `to-bottom`, `to-top`, `todo`, `translate`, `trash`, `triangle-alert`, `type`, `underline`, `undo`, `unlink`, `user`, `video`, `wikilink`, `x`, `zoom-in`, `zoom-out`.

The template's `atomd/icons.d.ts` (`IconName`) lists the same names; a test keeps both in step with atomd's icons.

`templates/atomd-sample-icons/` is a pack to start from: every icon,
with a thinner line.
