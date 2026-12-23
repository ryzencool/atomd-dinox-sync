# Components

A plugin's **components part** is code atomd runs in its own engine, not
in the plugin's: functions (components) atomd places where the plugin's
declarations name one. Know its terms first:

- **Desktop only.** The phone has no engine to load it in; there each
  declaration's fallback draws.
- **Signed, loaded when atomd starts.** An unsigned part, or one installed
  since atomd started, isn't loaded until a restart (while developing,
  `nsh run desktop --extension`, below).
- **No isolation.** It runs with atomd's own access, in atomd's engine:
  the plugin's grants name what it calls, but nothing stops a part that
  loops, leaks or throws from slowing atomd. The plugin's limits (memory,
  time per call) don't apply to it.
- **Not faster.** Measured on 2026-12-17 (50 task blocks in a note, a
  part against the same blocks drawn as elements): memory +0.2 MB, first
  frame about 95 ms either way, typing p95 slightly worse with the part
  (`docs/plugin-components.md`).

So it is for what elements can't do, by an author atomd can trust: a
block placed many times in notes that elements can't draw (its own
drawing, a key answered with no round trip), and reading the window as it
changes (Live state, below). A block that elements can draw stays
elements, and a page of its own is a panel.

```json
"components": { "source": "components.tsx", "entry": "components/components.nshpkg" }
```

- `source`: the entry, a `.tsx` or `.ts` file in the package. Its default
  export is what the SDK's `components()` makes.
- `entry`: the NSH extension package built from it, an `.nshpkg` file in
  the package. Its id is `<plugin id>.components`.

```tsx
/** @jsxImportSource nsh */
import { resource, vault } from "atomd";
import { Column, Text } from "atomd/panel";
import { components, type BlockProps } from "./atomd/components";

function TaskBlock(props: BlockProps) {
  const tasks = resource(() => vault.queryTasks({ limit: 50 }), { reloadOn: ["vault"] });
  return <Column gap={4}>{() => (tasks()?.rows ?? []).map((t) => <Text text={t.text} />)}</Column>;
}

export default components({ components: { TaskBlock } });
```

- A component is an NSH function component. It draws with `nsh` and
  `atomd/panel`, and calls atomd with the SDK's helpers (`vault.queryTasks`,
  `vault.queryRows`, `vault.setTask`, `resource`…), as a panel does. The calls are the
  plugin's: the same names, under the same capabilities and grants, and
  heard news is the plugin's. `host.params` is the background's, but
  `pluginId` stays unset until atomd has the part.
- It may import `nsh`, `nsh/base` and what the package bundles; not
  atomd's own modules. 512 KB at most, built.
- `./atomd/components` is generated from the manifest (`atomd plugin
  sync`, `atomd plugin check --fix`): `components()` with the plugin's id
  and API level, and the props' types. `atomd plugin check --fix` also
  writes the SDK modules it imports (`./atomd/parts`, `./atomd/live`)
  when the project lacks them.
- `./atomd/parts` and `./atomd/live` are the part's only: `atomd plugin
  build` refuses a background or a panel that imports them.
- `atomd plugin build` bundles the part, starts it once headless to read
  the names it registers, and writes them beside the package
  (`components.json`: `components`, `hooks`, `api`, `plugin`). It fails if
  the part registers for another plugin, or registers no component a
  declaration names, or takes longer than 10 s. `atomd plugin check`
  checks the source is there, `./atomd/components` is current and, once
  built, that every `component` named is exported.
- atomd loads components parts as NSH loads extension packages: signed,
  when atomd starts. A part that isn't loaded (on a phone, unsigned,
  installed since atomd started), whose component is missing or throws as
  it draws, is drawn by each declaration's fallback.
- While developing with atomd's source, `nsh run desktop --extension
  <part>` loads an unsigned part. A plugin's own tests (`atomd/test`)
  run its background code, not the part.

#### Live state

A component reads what its window shows as it changes from
`./atomd/live` (API 2.4): functions that read like signals. Read in the
component's body or a binding, the component draws again when the value
changes, with no event to listen to and no call to make.

```tsx
/** @jsxImportSource nsh */
import { Text } from "atomd/panel";
import { components } from "./atomd/components";
import { cursorBlock, typing } from "./atomd/live";

function Focus() {
  return <Text text={typing() ? "writing" : `in ${cursorBlock()?.type ?? "nothing"}`} />;
}

export default components({ components: { Focus } });
```

| Function | Value | Needs |
|---|---|---|
| `activeFile()` | the open note's path in the vault | `atomd.editor.read` |
| `selection()` | `{path, from, to, empty}` of the open note's selection, no text | `atomd.editor.getSelection` |
| `cursorBlock()` | `{path, from, to, type}` of the text block the cursor is in (`from` as `editor.readTextBlocks` gives it, `type` its kind: `paragraph`, `heading`…) | `atomd.editor.getSelection` |
| `scroll()` | `{path, top, height, viewport}`: how far the open note is scrolled, in points | `atomd.editor.getVisibleRange` |
| `typing()` | `true` while the open note changed within the last second | `atomd.editor.getSelection` |
| `theme()` | `{mode, id}`, as `host.params.theme` | |
| `locale()` | the app's language, as `host.params.locale` | |

- Each is `null` (`typing()` `false`) until atomd has handed it, where
  there is no open note, and where the plugin may not read it: it needs
  what its background would need to hear the same news
  (`atomd.editor.fileChanged`, `atomd.editor.selectionChanged`,
  `atomd.editor.visibleRangeChanged`), declared and
  allowed. `atomd plugin check --fix` adds what the functions used need.
- Positions are the ones `atomd.editor.getSelection` and
  `atomd.editor.readTextBlocks` give: a component reads where the user is
  live, then asks for what is there with the host calls it has.
- The values are the component's window's: a component in one vault's
  window never reads another's. Components are placed in the main
  window; a vault's own window draws the fallbacks, and reads nothing.
- Nothing is computed for a value no component of the window has read.
  `scroll()` changes with every frame of a scroll: keep what reads it
  small.
