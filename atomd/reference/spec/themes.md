# Themes

A theme is a file of design tokens in shadcn/ui's `cssVars` form (what
tweakcn and shadcn's themes export), each color with a light and a dark
value:

```json
{
  "cssVars": {
    "light": { "background": "#eceff4", "body": "#2e3440", "link": "#5e81ac" },
    "dark":  { "background": "#2e3440", "body": "#d8dee9", "link": "#88c0d0" }
  }
}
```

It goes over atomd's own theme (`crates/atomd-ui/themes/default.json`),
so it sets only what it changes. Colors are CSS colors (`#rrggbb`,
`#rrggbbaa`, `rgb()`, `oklch()`, `color-mix()`, …). A value atomd can't
read, or one of another kind than the token's (a length for a color), is
left out (logged) and the one under it stays; a file that isn't JSON, is
over 256 KB or isn't there skips the plugin with the reason in Settings →
Plugins.

How a file is read (API 1.30), as CSS custom properties are:

- `theme`'s values are both appearances', `light`'s the light one's and
  the dark one's unless `dark` sets it, `dark`'s the dark one's. A value
  only `dark` sets leaves the light appearance as it was.
- A value may name any token with `var(--name)` or `var(--name, fallback)`,
  in `color-mix()` too: atomd's (`var(--body)`), the file's own, or a
  plugin's own `x-` names (below). It names the token as all the layers
  end up making it, so a layer over the theme changes what it names. A
  name that names itself, directly or through others, is left out, its
  fallback too (as in CSS).
- A token keeps its kind: a value that isn't a color where atomd or NSH
  has a color is left out, and so is one that names such a value.
- The plugin's panels are drawn with the very tokens atomd is.

**Contract versions.** A theme file may say which version of atomd's theme
contract it was written for, at its top: `"atomdTheme": 2`. Without it, it
is 1. What a file draws under its version never changes when atomd updates:

- In version 2, some of atomd's tokens follow others unless a theme sets
  them: `ring` follows `primary`; `accent-foreground`, `card-foreground`,
  `popover-foreground` and `secondary-foreground` follow `foreground`;
  `secondary` follows `muted`; `input` follows `border`; `block-text`
  follows `link`; `block-other` follows `code-foreground`; `radius-ui`
  (atomd's corners) follows `radius`. A theme setting `primary` gets a
  focus ring of that color; one setting `radius` (as tweakcn's do) gets
  corners that round.
- In version 1 they keep atomd's own values, as they always did.

Write new themes as version 2 (the sample does). To change tokens a panel
plugin declares, put its plugin id and `cssVars` under `plugins`:

```json
{
  "atomdTheme": 2,
  "plugins": {
    "chart-colors": { "cssVars": { "theme": { "x-chart-up": "var(--primary)" } } }
  }
}
```

Each plugin section can set that plugin's declared `x-*` tokens, using
`theme`, `light` and `dark` as above. References to atomd tokens use the
app's final values. Settings → Customize lists enabled plugins' tokens
under their names. Edits are stored in the same `plugins` section of
`themeOverrides`, and that section is included in imports and exports.

#### The note's elements (API 1.47)

A theme also styles what a note is made of (headings, paragraphs, quotes,
code, lists, tasks, tables, links, …) with `styles`: one key a selector,
its declarations as CSS writes them. It goes over atomd's own note sheet
and under the user's changes (Settings → General → Typography, Settings →
Customize → Note elements).

```json
{
  "atomdTheme": 2,
  "cssVars": { "light": { "primary": "#5e81ac" } },
  "styles": {
    "note": { "line-height": "1.75" },
    "h1": { "font-size": "1.875rem", "font-weight": "700", "border-bottom": "1px solid var(--border)", "padding-bottom": "6px" },
    "h2": { "color": "var(--primary)", "margin-top": "28px" },
    ".dark h2": { "color": "#88c0d0" },
    "blockquote": { "background-color": "var(--muted)", "border-radius": "6px", "padding": "8px 12px" },
    "li[checked]": { "text-decoration": "none", "opacity": "0.6" }
  }
}
```

Selectors name Markdown's elements, not how atomd draws them, so a theme
keeps working as atomd's editor changes: `note` (the text as a whole, whose
color, font, size and line height the rest inherit), `h1`–`h6`, `p`,
`blockquote`, `pre` and `pre[lang=rust]`, `hr`, `ul`, `ol`, `ul[task]`,
`li`, `li[task]`, `li[checked]`, `table`, `th`, `td`, `img`, `math`,
`footnote`, and inline `strong`, `em`, `del`, `u`, `code`, `a`, `a:hover`,
`mark`, `sub`. `.dark ` before one applies in the dark appearance only.

- Properties: `color`, `font-family`, `font-size`, `font-weight`,
  `font-style`, `line-height`, `letter-spacing`, `text-transform`,
  `text-align`; `text-decoration` and its longhands,
  `text-underline-offset`; `background-color`, `opacity`; `margin-top`,
  `margin-bottom`, `padding`; `border` and its sides, `border-radius`;
  `height` on `hr`.
- Lengths in `px`, `rem` (the note's text size) or `em`; a line height as
  a factor. Text sizes in `rem` and line heights as factors follow the
  note's text size the user picks; spacing in `px` doesn't.
- Colors as in CSS, or a token: `var(--primary)`,
  `color-mix(in srgb, var(--primary) 30%, transparent)`.
- Not taken: descendant selectors (`blockquote p`), classes, `*`,
  `::before`, `content`, `width`, side margins, `position`, `display`,
  `box-shadow`, animations, `@media`. What isn't taken is left out
  (logged, and listed in Settings → Customize); the rest still applies.

The whole contract is `docs/theming.md`, 10; Settings → Customize → Copy a
prompt for AI gives it with the token names, for a chat to write a sheet.

#### A theme written as CSS (API 1.47)

A theme's `path` may end in `.css`: `:root`'s custom properties are its
light (and both appearances') tokens, `.dark`'s its dark ones, and its
rules on the note's elements its `styles`, as Settings → Customize
imports CSS. It is read under contract 2. Tailwind's and shadcn's own
at-rules (`@theme inline`, `@layer base`) are passed over, so a tweakcn
export works as it is.

```css
:root { --primary: #5e81ac; --background: #eceff4; --body: #2e3440; --radius: 0.5rem; }
.dark { --background: #2e3440; --body: #d8dee9; }
h1 { font-size: 1.875rem; border-bottom: 1px solid var(--border); }
.dark h2 { color: #88c0d0; }
```

A plugin that gives themes and nothing else runs no code: its folder is
`manifest.json` and its theme files, with no `bundle.js`, no
`capabilities.json` and nothing to allow. A signed release carries its
theme files as package assets (matched by `path`, with or without a
leading `assets/`), so the signature covers them; a development folder's
are read from the folder (Developer mode, as any unsigned plugin).

The theme chosen is kept per device (`theme`: `<plugin id>/<theme id>`).
The user's own changes (Settings → Customize) are a theme file of the same
form laid over the theme picked, kept for every device that syncs the vault
(`themeOverrides`); a plugin's panels are drawn with them too. The user can
also export what is drawn as a theme plugin folder of this form.
When its plugin is turned off, removed or no longer gives it, atomd's own
theme is drawn, and the plugin's theme comes back when it is on again.

The token names are the API, and they stay: later versions add names
(drawn with atomd's value until a theme sets them) and never rename or
remove one.

- Chrome: `background`, `foreground`, `icon`, `heading`, `muted`, `muted-foreground`, `soft-foreground`, `faint-foreground`, `accent`, `popover`, `primary`, `destructive`, `border`, `overlay`, `primary-foreground`, `card`, `success`, `scrim`, `ghost-hover`, `ghost-press`, `chip-hover`, `chip-press`, `grouped`, `pressed`, `switch-track`, and shadcn's names that panels' classes compile against: `accent-foreground`, `card-foreground`, `popover-foreground`, `secondary`, `secondary-foreground`, `input`, `ring`.
- Sidebar and search: `sidebar`, `sidebar-foreground`, `sidebar-accent`, `sidebar-selected`, `sidebar-border`, `search-lit`, `palette-footer`.
- Document: `body`, `placeholder`, `selection`, `link`, `link-hover`, `marker`, `code`, `code-border`, `code-foreground`, `mark`, `inserted`, `quote-border`, `rule`, `table-border`, `table-header`, `table-grip`, `checkbox-border`, `done-foreground`, `removed`.
- Code highlighting: `syntax-comment`, `syntax-keyword`, `syntax-string`, `syntax-number`, `syntax-title`, `syntax-attr`, `syntax-deletion`.
- Block families: `block-text`, `block-list`, `block-code`, `block-divider`, `block-table`, `block-other`.
- What floats (API 1.30): `popover-edge` (the hairline around menus, popovers, dialogs and toasts), `card-edge` (around cards), `popover-shadow` (the color shadows are cast in; each layer takes a share of its alpha).
- Sizes and fonts (API 1.30). Sizes are scales: every corner, text size and line height atomd draws is its own default times the token over its default, so the look stays atomd's while its proportions follow the theme.
  - `radius-ui`: atomd's corners (default: `radius`, NSH's 10px). `0px` squares every corner; circles and pills stay round.
  - `text-ui`: the chrome's text (default `13px`): menus, the sidebar, settings, the data table.
  - `text-doc`: the note's text (default `16px`): its body, headings, title and code blocks, with their line heights.
  - `font-sans`: the chrome's font, `font-mono`: every monospaced text (code in notes, the code of properties, plugin views and math), both the system's unless set.
- Data tables (API 1.30): `grid-header`, `grid-header-border`, `grid-found`, `grid-found-current`, `grid-star`, `grid-frozen-shadow`; the option colors `tag-0` to `tag-19`, each with `tag-N-foreground` for its text (`tag-9` follows `muted`).

`templates/atomd-sample-theme/` is a theme plugin to start from.
