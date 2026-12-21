# Panels

A view of `kind: "app"` is a **panel**: the
plugin's own TSX app, drawn by atomd's platform inside atomd's window, not
described as data. A page of the plugin's own is one: a reader, a shelf, a
board, a dashboard, a page with its own navigation, a header that stays
while the rest scrolls, its own scrolling areas, a canvas or an editor.
Write it as one from the start (`atomd plugin new <id> --template panel`);
don't build it from elements first, and don't ask for new elements to
build a page from. A piece of atomd's UI (a list in the sidebar, settings,
cards beside the note, a block in a note, a popover) stays elements: a
note with fifty blocks doesn't start fifty engines.

```json
"views": [{ "id": "stats", "title": "Word stats", "icon": "list",
            "kind": "app", "source": "panels/Stats.tsx",
            "entry": "panels/stats/bundle.js" }]
```

| Field | |
|---|---|
| `kind` | `spec` (the default: elements, above) or `app` |
| `entry` | With `app` only, and needed: the panel's bundle, a relative `.js` path in the package (at most 256 characters) |
| `source` | Optional on `contributes.views` and `contributes.blocks`. The TSX entry used by `atomd plugin build` and `dev`. |

`atomd plugin build` (and `dev`) builds each panel from its `source` and
ships it. By hand, that is `nsh build panels/Stats.tsx -o panels/stats`: `atomd/assets.ts`, imported by the background bundle, imports it
as `../panels/stats/bundle.js?url`, which puts it in the signed package at
that path, and `nsh build` copies it
to the output's `assets/`, where atomd also looks (`templates/atomd-sample-
plugin`). A plugin without a background bundle isn't supported yet.

**One plugin, one grant.** A panel runs in an engine of its own, with the
plugin's declaration (`nsh.json`), grant, package identity and data folder:
it may call what the plugin may, no more, and its calls are answered as the
background engine's. Its engine has the background's limits with a 250 ms
budget per call (2 s to load). It draws with `nsh/base` and atomd's theme: its tokens
(`bg-background`, `text-foreground`, `bg-primary`…) follow the theme picked,
light and dark, and its text follows atomd's language and font size. It
reaches atomd's own components and tree in no way.

**A panel lives while it shows.** A tab not shown, or its dock closed,
stops its engine; shown again, it starts again. So a panel keeps what it
needs with its tab (`atomd.view.setState`), and reads it back as
`host.params.state`. `host.params` includes the runtime parameters below and the panel's `view`, `leaf` and
`state`.

**Talking to the plugin.** A plugin with panels gets, without declaring
it:

| Name | Data | Result |
|---|---|---|
| `atomd.panel.post` | `{data, view?, leaf?}` | posted. From a panel, `data` goes to the background engine; from the background, to its panels: all, or those of `view` or in tab `leaf`. `data` is JSON, at most 1 MB |

Both sides hear it as `atomd.panel.message`: the background as `{view,
leaf, data}` (it starts the plugin if it waited), a panel as `{data}`. A
panel asks for what it shows when it starts; the plugin answers, and pushes
again when that changes. The SDK (`"atomd"`) wraps it (`panel.post`,
`panel.onPluginMessage`, `panel.post`, `panel.onMessage`, `panel.params`,
`view.setState`), and asks and answers over it: the plugin exports
`const api = serve({ counts: () => … })`; a panel calls
`const bg = connect<typeof import("../App").api>()`, then
`await bg.counts()` (typed by `api`, rejected with what the method threw
or after 120 s), and loads again when the plugin calls `api.changed()`
(`resource(() => bg.counts(), { reloadOn: [bg.changed] })`). The posts
stay for a stream (a reply written as it comes).

Panels show on macOS, Windows and iOS; on Android and Linux the view
says it can't show yet. `platforms` says where a plugin runs, not where
its panels draw: on Android (in `mobile`) and Linux (in `desktop`) it
runs, with its commands, settings and views of elements, and only its
panels are left blank. A plugin that must work there gives that device
another way in (its files, a command, a view of elements) or names the
platforms it supports (`platforms`, above). On a
phone a `role: "home"` view is the screen the app opens on: the whole
width, over the navigation bar, the notes it opens sliding in over it.
With none on, the phone shows atomd's own home, the vault as cards
(`crates/atomd-app/src/home.rs`, native); a plugin's home replaces it, and
`plugins/home` is the same page as a plugin, a starting point for one's
own.

**The tab's bar is atomd's.** A panel in a tab draws no copy of the
tab's bar (its title, path and actions); what moves inside the page, as
its own tabs or filters, it draws itself. It names what goes in atomd's with `atomd.view.setHeader`, and
atomd draws it where a note's path is, in its type and theme, so every tab
looks alike whatever the plugin:

```ts
import { view } from "atomd";
view.setHeader({
  crumbs: [{ id: "library", label: "Library" }, { label: "Walden" }],
  status: "Analyzing 2/5",
  actions: [{ id: "analyze", icon: "sparkles", label: "Analyze" },
            { id: "weak", icon: "highlighter", tooltip: "Weak words", active: true }],
});
view.onHeaderPressed((id) => { if (id === "library") showLibrary(); });
```

- `crumbs` (at most 6): where the tab is, left to right; one with an `id`
  is pressable (not the last, which is where it is).
- `status`: a short line, muted, between them and the buttons.
- `actions` (at most 8): `{id, icon, label?, tooltip?, active?,
  disabled?}`, atomd's ghost buttons (an icon, and its `label` beside it
  when given); `active` shows one on. There is no filled or colored
  variant: what a plugin offers looks as atomd's own.
- Pressing sends `atomd.view.action {view, leaf, id, action: "press"}` to
  the plugin's background and its panels (`view.onHeaderPressed`).
- The header stays with the tab while the panel is stopped (the tab hidden)
  and goes when the tab closes or the plugin stops. A tab without one has
  no bar: the panel starts at the top.

**Colors and type are the theme's.** Draw with the theme's tokens (classes
such as `bg-background`, `text-muted-foreground`, `border-border`,
`bg-primary`, or `token("primary")` from `nsh`) and the components of
`"atomd/panel"`; leave the font to atomd. Then the panel follows the theme
the user picked, light and dark, and their font size. `atomd plugin check`
warns of a color written in the code (`style/raw-color`: `"#f08c00"`,
`rgba(…)`, a class's `bg-[#fff]`) and of a font of its own
(`style/font`); a line ending in `// atomd-allow-color` keeps a color on
purpose (a picker's swatches, a chart's palette).

**Responsive panels.** One panel serves a desktop tab (wide, a pointer,
hover), the sidebar (narrow), an iPad (wide or, in Split View, narrow,
touch) and a phone (narrow, touch). Lay it out by the room it is given,
never by the device: an iPad in Split View is as narrow as a phone, a
desktop sidebar narrower still. In a panel, NSH's `windowSize()` is the
panel's own size and `horizontalSizeClass()` its class (`compact` under
600 pt, `regular` above; UIKit's own trait on iOS), both reactive; or
read a view's width with `onLayout`, as `plugins/home` does (two columns
of compact cards under 600 pt, a grid of wider ones above). When compact,
keep 16 pt page margins and 12 pt gaps. Pick the input by `Platform`
(`isMobile`): touch targets at least 44 pt, press-and-hold for a menu, no
meaning that only `hover:` shows, which a finger never triggers.

**Platforms.** `Platform` from `"atomd"` names where the plugin runs, as
Obsidian's `Platform` does, from NSH's `platform`:

| Field | True on |
|---|---|
| `isDesktop` / `isMobile` | macOS, Windows, Linux / iOS, iPadOS, Android |
| `isMacOS`, `isWin`, `isLinux` | that desktop |
| `isIosApp`, `isAndroidApp` | iPhone and iPad / Android |
| `isPhone`, `isTablet` | the device: a phone / a tablet (`platform.idiom`) |
| `name` | NSH's name (`macos`, `windows`, `linux`, `ios`, `android`, `web`) |

They are the device's and never change while the plugin runs. Unlike
Obsidian's, `isMacOS` is false on an iPhone. A platform NSH adds later
(HarmonyOS) comes as a new `name` with every `is…` of an OS false: test
the capability you need (`isMobile`, a size class), not a list of OSes.
A manifest's `platforms` and the `platform` / `mobile` context keys of
`when` name the same platforms.

**Looking like atomd.** `"atomd/panel"` gives a panel atomd's look:
`Page`, `Column`, `Row`, `Card`, `Text`, `Heading`, `Section`, `Field`,
`SettingRow`, `Divider`, `Button`, `Input`, `Switch`, `Checkbox`,
`Progress`, `Badge`, `Alert`, `Skeleton` and `Empty`, with atomd's sizes,
wrapping `nsh/base` (`atomd plugin sync` keeps it current). A panel is
given atomd's theme, so they follow the theme the user picks.

For your own panel styles, use token classes for colors and for sizes that
match the theme defaults, such as `rounded-(--radius-ui)` for 10 pt and
`text-(length:--text-ui)` for 13 pt. For other sizes, pass the default point
size to `radius(n)`, `uiText(n)` or `docText(n)` from `"atomd/panel"` in `style` to
scale corners, font sizes and line heights with the live theme. `radius(n)`
follows the theme's shape scale (`radius-xs` to `radius-xl`) as atomd's own
corners do, and `line(n)` gives a border width of 0.5, 1 or 2 pt at the
theme's `line-thin`, `line` or `line-thick`. Keep spacing, widths and heights
fixed. For pills (a switch, a chip, a pill button) use `rounded-(--radius-full)` or `pill()`, which a theme may square; keep `rounded-full` for circles such as dots and avatars.

The host's source checker warns about fixed styles such as `bg-red-500`,
`color: 'red'`, and `fontSize: '14px'`. Use token classes such as
`bg-background` or `text-foreground`, or read a color with `token()` in an
inline style. The checker works line by line and may miss multiline styles.
It is available as a library and plugin loading is independent of its warnings.

The sample plugin's `nsh.json` points to `atomd/theme.json`. This generated
file holds atomd's flattened default light and dark tokens and contract
version. `nsh build` reads it to recognize classes such as `text-heading`,
and `nsh dev` uses it for standalone panels. When atomd runs a panel, its
current theme overrides those defaults. Refresh the sample and bundled
Codex Agent copies from the repository root with
`ATOMD_BLESS=1 cargo test -p atomd-ui the_plugin_themes_match_the_contract`.

**Panel tokens.** To use a color or length of your own, set
`"tokens": "tokens.json"` inside `contributes` in `manifest.json`. For example:

```json
{
  "cssVars": { "theme": { "x-chart-up": "var(--success)", "x-chart-gap": "6px" } }
}
```

Every name in the file must start with `x-`. Settings → Plugins reports
rejected entries. The file has the same 256 KB limit and signed asset
rules as a theme file. Ship it as an asset in a signed release, for
example via a `?url` import in the background bundle. Panels of this
plugin receive these defaults, then the theme and user overrides for its id.

NSH 0.8.0 reads a single theme file or inline object. Keep `nsh.json`
pointing to your copy of `atomd-theme.json` and add the `x-*` defaults to
that copy so `nsh build` recognizes `bg-x-chart-up` and `nsh dev` can draw
it. Use literal lengths in the build-time copy when the declared lengths
use `var()`. Keep the separate `tokens.json` for atomd.

**Panels only**. A plugin whose views and settings page are
all panels, whose ribbon buttons open views, and that has no commands,
declarative settings, menus, code blocks, embeds, suggestions or toolbar
items (themes and icon packs may come along) may leave its background code out: a
development folder then needs no `bundle.js`, only `manifest.json`,
`capabilities.json`, `app.json` and its panels' bundles, and atomd starts
no background engine for it. Its panels run under its declaration and
grant as any panel's; `atomd.panel.post` from them fails, as there is
nothing to post to. Listing anything in `activation` asks for its
background. A folder that has a `bundle.js` runs it, when its panels are
first shown (the Codex plugin's chat panel talks to its background so), and
a signed release always runs its code.
