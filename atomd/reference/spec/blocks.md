# Blocks

A block is drawn by the plugin as a code block is, but placed by the
user in the vault and bound to data there: a table's view or a note's
fenced block (docs/custom-blocks.md). The manifest declares each with
what it needs:

```json
"blocks": [{
  "id": "board", "title": {"en": "Board", "zh-CN": "看板"},
  "surfaces": ["tableView", "markdown"],
  "inputs": {
    "cards": { "type": "table", "access": "write" },
    "lane": { "type": "field", "of": "cards", "kinds": ["single_select"], "title": {"en": "Lanes", "zh-CN": "分栏"} },
    "wip": { "type": "number", "optional": true, "default": 3 }
  }
}]
```

- `id`: lowercase `[a-z0-9][a-z0-9-]*`, once per plugin, not one of its
  `codeBlocks` languages. A table's view names it `<plugin id>/<id>`; a
  Markdown file's block is a fence of the word `id`.
- `inputs`, in the order the binding form shows them, at most 16: `type`
  `table`, `field` (`of` the table input it belongs to, `kinds` the field
  types it takes, as `.table` files name them), `folder`, `file` (a file
  of the vault, by its path), `text`,
  `number`, `boolean`, `choice` (`options`); `access` `read` (default) or
  `write` for a table; `optional`; `default` for a value; `title`
  localized as the manifest's names.

atomd draws the binding from the declaration. Placed in a table (Add a
view offers the blocks of plugins that are on), its first table input is
that table, and a field is matched by its name or its title (any of its
translations), else by being the only field of its kinds. What is matched
is kept in the view, by id. A required input left unbound shows the
binding form in place of the block; the view's Inputs button opens it
again. In a note, the block's body binds by name, a `name: value` a line
(`cards: Tasks.table`, `lane: Status`, a table path from the vault's top
or the note's folder), and keeps its state on a `state:` line; until all
required inputs are bound, the block shows what to write.

Bound, the plugin hears `atomd.block.render`: `inputs` a table as `{path,
table}`, a field as its id, a value as chosen, `null` for an optional one
left unbound. It answers with `atomd.ui.block {key, spec}`. Its controls
send `atomd.view.action {view: "block", key, …}`; it hears
`atomd.block.changed` when its tables change, `atomd.block.selected` as the
table's selection moves and `atomd.block.hidden` when it is no longer shown.
Rebinding makes another instance (another `key`).

Binding a table is what lets the plugin use it: the row calls
(`vault.queryRows`, `vault.addRow`, `vault.updateRow`, `vault.deleteRow`, `vault.moveRow`) work on the
tables its shown instances bind (writes only with `access: "write"`), or on
any table for a plugin the user let read (`vault.read`) or write
(`vault.write`) files. The calls are granted with the blocks; nothing to
declare. They are the UI spec's table actions, keyed by field id where a
spec's `$query: "table"` keys rows by field name.

`atomd.block.setState {key, state}` keeps up to 16 KB of state where the
instance is placed (the view's line, as one undo step; the block's
`state:` line); the next `atomd.block.render` gives it back. The SDK's
`tableView(id, fn)` and `markdownBlock(id, fn)` take `stateVersion` and `migrate`
for state an older version kept; with no `migrate` it is dropped.

A table's view of a block whose plugin is missing shows the block's name
and Install (from the community list); one whose plugin is off, Turn on.

#### A block drawn by a panel

A block's table view is drawn one of two ways, chosen by its author, as a
view's is: as elements by the plugin's background code (no `kind`: the
above), or by a **panel** of its own (`kind: "app"`, above, Panels): the
plugin's TSX app in an engine of its own. A table view that is a page of
its own (a board, a timeline, a heatmap, keys answered with no round trip)
is a panel; a summary that may also go in a note's text is elements. A block has
one way of drawing; a panel block's `surfaces` is `["tableView"]` only (a
note holds many blocks, an engine each isn't affordable).

```json
"blocks": [{
  "id": "heat", "title": "Heatmap", "surfaces": ["tableView"],
  "kind": "app", "entry": "panels/heat/bundle.js", "source": "panels/Heat.tsx",
  "inputs": {
    "days": { "type": "table" },
    "date": { "type": "field", "of": "days", "kinds": ["date"] }
  }
}]
```

Placing, binding, matching, the Inputs button and the missing-plugin card
are the same. Bound, atomd shows the panel in the view instead of asking
for `atomd.block.render`:

- `host.params.block` is the instance, as `atomd.block.render` says it:
  `{key, block, surface: "tableView", path, inputs, state, selected}`;
  `host.params.view` is `block:<id>`.
- The panel hears `atomd.block.changed {key}` and `atomd.block.selected
  {key, selected}` itself (they go to the panel, not to the background
  code), and keeps its state with `atomd.block.setState {key, state}`.
- It reads and writes the bound tables with the row calls, under the same
  rule: allowed while the instance shows.
- It lives while the view shows: another view of the table, another tab
  shown, or the view rebound stops its engine; shown again, it starts
  again from the state the view kept. Each open instance is one engine
  (about 8 MB), so a table view is what a panel suits, not a list of them.
- Where panels can't be drawn (Android, Linux and the web for now), the
  view says so, as a panel view does.

In the SDK, `blockInstance()` gives a panel its instance in the shape
`tableView` gives one (`inputs`, `state`, `save`, `selected()`, `changed`):

```tsx
/** @jsxImportSource nsh */
import { mount, Text } from "nsh";
import { blockInstance, resource, vault } from "atomd";

const view = blockInstance<{ days: { path: string; table: string }; date: string }>();
const rows = resource(() => vault.queryRows(view.inputs.days), { reloadOn: [view.changed] });
mount(() => <Text>{rows()?.total ?? 0} days; selected {view.selected()?.title ?? "none"}</Text>);
```

A plugin whose blocks are all panels, with nothing else that needs code
behind it, runs no background engine.

#### A block drawn by a component

A block may also be drawn by a **component**: a function of the plugin's
components part (Components, below), run in atomd's own engine and placed
in the block's spot. It runs in no engine of its own, so a block with a
component may be placed in Markdown files whatever its `kind`:

```json
"blocks": [{
  "id": "tasks", "title": "Tasks", "surfaces": ["markdown"],
  "kind": "spec", "component": "TaskBlock"
}]
```

- `component`: a name the components part exports (letters, digits, `_`
  and `$`, at most 64). The plugin needs a `components` part.
- Its `kind` is how it is drawn where the component isn't (a phone, or the
  part not loaded): `"spec"` by the background code (`atomd.block.render`,
  as above), `"app"` by its panel. With no `kind` it is drawn by the
  component only: elsewhere a card says why (desktop only, not loaded, or
  it failed) in its place.
- Placing, binding, matching, the Inputs button, state, the row calls and
  their rule are the same.

The component's props are the instance as `blockInstance()` gives it a
panel, with the block's body in a Markdown file:

```ts
type BlockProps<I, S> = {
  key: string; block: string; surface: "markdown" | "table"; path: string;
  inputs: I; state: S | null; source?: string; vault: string;
  selected: () => TableRow | null;   // follows the table's selection
  changed: Reload;                   // for a resource's reloadOn
  save(state: S): Promise<null>;     // atomd.block.setState
};
```
