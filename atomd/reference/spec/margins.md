# Margins

A plugin puts cards beside a note's text, each level with the words it is
about: comments, a reviewer's notes, a reading aid's explanations (API
1.40). The note's tab has a margin on each side; a plugin names the ones
it uses in its manifest, at most 2:

```json
"margins": [{ "id": "notes", "side": "right", "title": "%margin.notes%" }]
```

```js
const { version, blocks } = await host.call('atomd.editor.readTextBlocks', { path });
await host.call('atomd.editor.setMargin', { path, margin: 'notes', version, cards: [
  { id: 'c1', from: 120, to: 134, spec: { root: 't', elements: { t: { type: 'Text', props: { text: 'A hard word' } } } } },
] });
host.on('atomd.view.action', (e) => {
  if (e.view === 'margin:notes' && e.action === 'select') reveal(e.card, e.path);
});
```

- A card is `{id, from, to?, title?, meta?, tone?, actions?, collapsed?,
  spec?}`: its anchor, a range of the note (or a point, without `to`),
  and what it shows, up to 16 KB. atomd draws it as other editors draw
  comments: a head with `title` and `meta` (muted beside it: a
  pronunciation, an author, a time), a bar on its edge in `tone` (a theme
  color, as marks'), and its `spec` below (Views; at most 200 elements). `actions` (at
  most 4, `{id, icon, label?}`) are buttons in the head, shown while the
  card is lit.
  A card with a head and a spec opens and closes with the chevron;
  `collapsed: true` starts it closed. A `title` or a `spec` at least. At
  most 1,000 cards a margin; `cards: []` clears it.
- `version` works as `editor.decorate`'s: cards sent against an older one
  are moved through the edits since, then move with each edit; a card
  whose text is deleted goes.
- atomd draws them: in the theme, level with their anchors, pushed down
  past the card above, scrolling with the text. The card picked (pressed,
  or the caret in its text) sits level with its text, the cards above it
  moving up to make room, so a crowded margin still reads beside the
  text. The text makes room (down
  to 420 points wide); a window narrower than that shows no margins, and
  the phone none yet.
- The pointer on a card lights its anchor in the text and draws a line
  between them; the pointer on the anchor lights its card. A margin with
  `"leaders": "always"` shows every card's line, faint, the lit one in
  the accent, as a word processor's comments in the margin do; `"hover"`,
  the default, only the lit one's, as a web editor's.
- Its events are `atomd.view.action`s of `view: "margin:<id>"`, each with
  the `card` and the note's `path`: a press on a card is `action:
  "select"` (`id` the card's); a head's button, or a button, input or
  toggle of its spec, `press`, `submit` or `change` with the element's
  `id`, as in other views; to the background and the plugin's panels
  (`margin(id).show(path, version, cards)` in the SDK gives each card
  `onSelect` and its buttons `onPress` closures).
- Cards go when the note closes and when the plugin stops; they aren't
  saved.
