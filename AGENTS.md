# Developing this atomd plugin

Reply in the user's language. Put user-facing strings in the plugin's
`i18n/` catalogs (at least `en` and the user's language) and show them
with `t("key")`. Keep code identifiers in English.

atomd runs plugins in QuickJS, with no browser DOM or Node.js. Everything
a plugin needs comes from `"atomd"`: host helpers (`readFile`, `openFile`,
`setTask` …), atomd's elements (`Column`, `Text`, `Button` …) and the
surfaces they go in. `atomd/api.d.ts` types every host call;
`atomd/llms.txt` indexes the reference: one file per topic in
`atomd/reference/` (a host namespace, the events, the manifest, a spec
section, a porting guide). Read only the topics the task needs.

## Write UI with JSX

One JSX vocabulary, atomd's elements, draws every surface:

~~~tsx
import { Async, Button, Column, openFile, queryTasks, resource, t, view } from "atomd";

const open = resource(() => queryTasks({ where: { field: "completed", value: false }, limit: 20 }), { reloadOn: ["vault"] });

view("sidebar", () => (
  <Async of={open} empty={t("none")} isEmpty={(r) => !r.rows.length}>
    {(r) => (
      <Column>
        {r.rows.map((task) => (
          <Button key={[task.path, task.line]} label={task.text} onPress={() => openFile(task.path, { line: task.line })} />
        ))}
      </Column>
    )}
  </Async>
));
~~~

- Surfaces: `view(id)` (a sidebar or tab), `block(language)` (fenced code
  blocks), `embed()`, `settings()`, `popover(item)`, `linkPreview()`,
  `modal()`, and `margin(id).show(path, version, cards)` (cards beside the
  note). Each takes a function that returns JSX; it draws again when a
  signal or `resource` it reads changes.
- Load data with `resource(load, { reloadOn })` and draw it with `Async`:
  it shows loading, a failure with Retry, empty, and waits for atomd's
  index. Write with `r.change(optimistic, write)`: the UI changes at once
  and goes back, saying why, if the write fails.
- Events: `onPress={() => …}` runs your code (one round trip). For typing
  and toggles that only keep a value, bind it instead, kept in atomd with
  no round trip: `const form = state({ q: "" })`, then
  `<Input value={form.bind("q")} />`, and read `form.get("q")` when it's
  submitted.
- A list longer than a screen draws with `<Each of={rows}>{(row) => …}</Each>`:
  `rows` a loaded list or `form.list("rows")`; atomd repeats one row, and
  a closure in it hears its item (`(value, event) => event.item`). A
  `map` sends every row on every change.
- `t("key", { count })` says `key.one` when `count` is 1 and the
  catalog has it (`"words": "%{count} words"`, `"words.one": "%{count} word"`).
- `toolbar(() => [...])` sets a view's bar buttons.
- A panel (`kind: "app"`, `panels/*.tsx`) is an NSH app with its own
  views, for what elements can't draw (canvases, custom drawing). Start
  its file with `/** @jsxImportSource nsh */` and take components from
  `"atomd/panel"`. The plugin answers it with `export const api =
  serve({ counts: () => … })`; the panel calls `const bg =
  connect<typeof import("../App").api>()`, `await bg.counts()`, and loads
  again on `api.changed()` with `resource(…, { reloadOn: [bg.changed] })`.
  Test `serve` with `atomd.ask(app, "counts")`.

## Start from the nearest kind

`atomd plugin new <id> --template <starter>` makes a small plugin of one
kind, with its test: `note-list` (a sidebar list), `code-block`,
`command` (changes the selection), `settings`, `margin` (cards beside
the note), `ai-tool` (a tool for atomd's agent), `panel` (a tab drawn
with atomd/panel, asking its background). This one is `settings`.
Read the nearest one before writing a kind this plugin doesn't have.

## Edit and verify

Run these commands from the plugin folder. Create a test vault and put a
Markdown file in it before running a command that needs an open note.

~~~sh
atomd plugin check --fix --json
atomd plugin test
atomd plugin build --out ./dist
atomd plugin run ./dist --vault /path/to/test-vault --open Example.md --view sidebar
atomd plugin shot ./dist --vault /path/to/test-vault --open Example.md --view sidebar --out shot.png
~~~

Look at what you drew: `shot` draws a view (`--view sidebar`, or a view
id for its tab) or a code block (`--block <language> "<source>"`, with
`--open` for the note it is in) the way atomd draws it, waits until the
plugin stops redrawing and writes a PNG. Add `--dark` and `--width 280`
to check the dark theme and a narrow sidebar, or `--all` for one picture
per language in `i18n/`, light and dark, 280 and 800 wide (named
`sidebar-zh-CN-dark-280.png` and so on). A panel (`kind: "app"`) is drawn
with its background running, so what it asks is answered. Each element
that runs past the view's right edge or is squeezed to nothing is printed
as a `layout:` line (with what it says); fix those at 280. `run` takes the same
`--view` and `--block` and prints the specs as JSON lines instead.

Test the way a person uses the plugin: `fakeAtomd()` from `"atomd/test"`
gives an in-memory vault, and `atomd.screen(app, { view: "sidebar" })`
(or `{ block }`, `{ leaf }`, `{ margin }`) reads what a surface shows
(`texts()`, `waitFor("words")`) and uses it (`press`, `check`, `pick`,
`type`). The fake also opens files in the editor (`editorChanged`, `editorEdited`),
changes the vault (`vaultChanged`),
selects text (`select`), changes settings (`settingChanged`, or
`settings` up front), calls an agent tool (`agentTool`), and records what
the plugin opened (`opened`), replaced (`replaced`) and put in a margin
(`marginCards`). Check the JSON lines from `run` for renders, notices, status
items, vault writes and console entries. For a running desktop app, turn
on Developer mode and use `atomd plugin logs <id> --json`.

## Files

| File | Purpose |
| --- | --- |
| `App.tsx` | Background entry: surfaces and event handlers |
| `panels/*.tsx` | Panels (`kind: "app"` views), when it has any |
| `manifest.json` | Contributions, plugin identity, and `grants` for what the code can't show |
| `nsh.json` | NSH entry and build number. atomd writes its capabilities: don't edit them |
| `App.test.tsx` | Tests |
| `atomd/` | The SDK (`atomd plugin sync` overwrites it; keep your code out). `assets.ts` is generated from `manifest.json` |

## Porting from Obsidian or SiYuan

There is no compatibility layer: port to native atomd calls.

1. Look up each API the plugin uses in `atomd/reference/porting/obsidian.md`
   or `atomd/reference/porting/siyuan.md`, or with the MCP `api_lookup`
   tool (`addRibbonIcon`, `processFrontMatter`, `fetchPost` …).
2. Move commands, ribbon items, views and settings into `manifest.json`;
   handle them by id in `App.tsx`.
3. Rewrite DOM UI as JSX surfaces (above), or as a panel where elements
   can't draw it. Where a row says there is no equivalent, use its
   workaround or drop the feature and say so.
4. Loop: `atomd plugin check --fix` (it writes `nsh.json`'s capabilities
   from the code), `atomd plugin test`, `atomd plugin run`.

## Common fixes

- For `ERR_ACCESS_DENIED`, run `atomd plugin check --fix`. A computed host
  name, another plugin's method (`atomd.plugins.call:<plugin>:<method>`),
  files, the network or processes go in `grants` in `manifest.json`, in
  the shape of NSH's capabilities (`{"host": [...], "network": {...}}`).
  Then rebuild. In the desktop app, approve the changed grant in Settings.
- For `ui/pragma`, a panel's file lacks `/** @jsxImportSource nsh */` or
  imports atomd's elements: `atomd plugin check --fix` adds the pragma.
- For `ui/states`, draw a `resource` with `<Async>` (or read its
  `.error()`), so loading and failures show.
- For mismatched ids or versions, edit `manifest.json` and run
  `atomd plugin check --fix`. It also raises `minApi` for literal host
  names it finds.
- For a missing panel bundle, check the view's `source` and `entry` and
  rerun `atomd plugin build`.
- For `sdk/stale`, run `atomd plugin sync`.
- For a command that never fires, check its manifest id, its `when`
  condition and the id handled in `App.tsx`.
