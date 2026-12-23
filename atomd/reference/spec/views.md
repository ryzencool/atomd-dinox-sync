# Views

A plugin's panels are its views (`contributes.views`). Where one goes is
its `placement`: `left` is atomd's sidebar (an icon in its strip, beside
the files and the search), `right` and `bottom` the other docks, `tab`
the center. With `lifecycle: "panel"` it is a fixed panel there, which the
user hides but doesn't close.

**On the phone** a companion view (Roles, places and context) shows in one
of two places, by its `placement`:

- `tab` (the default) and `split`, with no `role`: a page of its own, over the one it was
  opened from. ‹ closes it. Opened again while it is there, atomd goes back
  to it.
- `left`, `right` and `bottom`, or `role: "companion"`: beside the note, in the Related sheet's
  **Plugins** tab, with the note's outline and backlinks.

The plugin hears it open, shown and hidden, and draws it by its `leaf`, as
on the desktop. A document or home view is in neither.

`contributes.sidebar` is gone: a manifest that has it is
refused, saying to declare a view instead.

`content` of a view:

```json
{
  "actions": [{"id": "new-chat", "icon": "rotate", "label": "New chat"}],
  "spec":    { "root": "body", "elements": { "...": "..." }, "state": {} },
  "footer":  "composer",
  "follow":  true
}
```

`actions` are icon buttons in the header, next to the close button. `spec`
is a UI spec (docs/ui-specs.md): json-render's `root` + `elements` by id +
`state`, drawn by atomd with its own controls. `footer` names an element of
the spec outside the root's tree, pinned below the scrolled body; both
share the spec's state. With `follow`, the body scrolls to its end after
each render.

The same specs make a code block's body (`atomd.ui.block`), a margin card,
a link preview, a toolbar popover and a modal. Element lists (`body`) are gone: a call sending one is refused, naming docs/ui-specs.md.

```json
{ "root": "list", "state": { "done": false },
  "elements": {
    "list":  { "type": "Column", "props": { "gap": 8 }, "children": ["title", "done", "save"] },
    "title": { "type": "Text", "props": { "text": "Groceries", "weight": "semibold" } },
    "done":  { "type": "Checkbox", "props": { "label": "Done", "value": { "$bindState": "/done" } } },
    "save":  { "type": "Button", "props": { "label": "Save", "variant": "primary" } }
  } }
```

A plugin writes them in JSX: `"atomd"`'s elements (`Column`, `Text`,
`Checkbox` …) compile to a spec, naming elements by their place, and
`view.render()`, `block()` and the other surfaces send it. `atomd/api.d.ts` has
the catalog's types (`UiProps`, `UiElement`, `UiSpec`), and
`"atomd/test"` reads what a surface shows (`atomd.screen`: `texts()`,
`press`, `type` …).

A spec is checked when it arrives: its tree (every child there, once, no
cycle, 2000 elements, state 256 KB), and each element against the catalog
(its type, props, events, actions, expressions). A spec that fails is
refused with what is wrong. The element's id is what `atomd.view.action`
reports, and gives it the test id `<type>-<id>` (`button-save`,
`text-title`; IconButton's is `button-<id>`).

| `type` | Props |
|---|---|
| `Column`, `Row` | children; `gap`; `Row`: `justify` (`start`/`center`/`end`/`between`) |
| `Card`, `Bubble`, `Composer` | children; a bordered card, a message bubble on the right, the input box |
| `Text` | `text`, `tone` (`muted`/`faint`/`danger`/`accent`), `size` (`xs`/`sm`/`lg`), `weight` (`medium`/`semibold`), `mono`, `strike`, `center` |
| `Icon` | `name`, `size`, `tone` |
| `Chip` | `text`, `icon` |
| `Status` | `text`, an activity line |
| `Empty` | `icon`, `title`, `text` |
| `Diff` | `before`, `after`, a find/replace preview |
| `Divider` | |
| `Button` | `label`, `variant` (`primary`), `submits`; event `press` |
| `IconButton` | `icon`, `label`, `variant` (`round`), `submits`; event `press` |
| `Input` | `value` (bindable), `placeholder`, `multiline`, `autofocus`; event `submit`. Unbound, it empties as its text goes out; bound, it keeps it |
| `Markdown` | `text`, `sourcePath`: Markdown, read-only (below) |
| `Image` | `src` (a vault path, an `http(s)` address or a `data:` picture; Pictures from plugins), `alt`, `width` |
| `Table` | `columns` (header texts), `rows`: lists of cells, each text, a number or `{element: id}`; at most 500 rows, 20 columns |
| `Toggle`, `Checkbox` | `label`, `value` (bindable); event `change` |
| `Select` | `options: [{value, label?}]` (at most 50), `value` (bindable); event `change` |
| `Slider` | `label`, `min`, `max`, `step`, `value` (bindable); event `change` |
| `Progress` | `value`, 0 to 1 |

Props may be expressions read in the spec's state: `{"$state": "/path"}`,
`{"$bindState": "/path"}` (the control writes it), `{"$item": field}`,
`{"$index": true}` and `{"$bindItem": field}` inside a `repeat`,
`{"$cond": …, "$then": …, "$else": …}`, `{"$template": "Hi ${/name}"}`.
An element's `visible` is a condition (`{"$state": "/n", "gt": 0}`,
`$and`, `$or`, `not`); `repeat: {statePath, key?}` draws its children per
item.

**Events.** A control's event runs its `on` actions: `setState`,
`pushState`, `removeState` change the state in atomd, with no round trip;
`emit` sends the event to the plugin. A control without `on` sends its
event to the plugin as `atomd.view.action {view, id, action, value}`,
`action` `press`, `submit` (with the text) or `change` (with the value),
plus `state` when the spec has one and `params` from an `emit`. A control
whose `value` is bound writes the state instead of sending `change`
(unless its `on.change` says `emit`). Pressing a Button with `"submits":
"<input id>"` submits that input, as Return in it does: atomd sends
`submit` with the text and clears the input. Text typed but not sent
survives renders.

**Renders.** Each render replaces the spec. An element whose definition is
the same as the last render's (by id) is kept as it is, so a long view
that adds one element draws one. The state stays as the user changed it
while the plugin sends the same `state`; a different `state` replaces it.

`Markdown` draws Markdown as atomd's elements, not an editor:
paragraphs with bold, italics, strikethrough, code and links, headings,
lists and tasks (shown, not checkable), quotes, code blocks, tables,
rules and images; HTML shows as its text, front matter not at all. A
link opens when pressed: a web address in the browser, anything else as
a wikilink from `sourcePath` (a vault path; the vault's root without it),
a note at its `#heading`. Images (`![](path)` from `sourcePath`'s
folder, `![[pic.png|300]]` by name) show at their size, no wider than the
view. Up to 200 000 bytes and 2000 blocks; past that it is cut.

Cost: a spec is read and checked once per render, then each element is
drawn from a memo of its definition and its props in the state: a state
change resolves every element's props again and draws again only those
whose props changed. A `Markdown` element is parsed when its text
changes; images are found (from the vault index) and measured off the
window's thread, their sizes remembered for the views drawn after.

Icons: `sparkles`, `rotate`, `x`, `arrow-up`, `stop`, `note`, `check`,
`plus`, `search`, `copy`, `trash`, `link`, `list`, `todo`, `settings`,
`folder`. Anything else is a puzzle piece.
