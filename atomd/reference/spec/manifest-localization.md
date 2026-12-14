# Manifest localization

Since API 1.31, the plugin's name and description, titles of commands,
views (including the sidebar), ribbon buttons, menu entries, submenus,
settings and toolbar items, toolbar layout names, and setting descriptions,
option labels and placeholders can use any of these forms:

- Plain string: `"title": "Word count"`.
- Inline translations: `"title": {"en": "Word count", "zh-CN": "字数统计"}`.
- Message key: `"title": "%wordCount.title%"`, with `"wordCount.title"` in
  `i18n/en.json` and other flat JSON catalogs such as `i18n/zh-CN.json`.

Set `minApi` to `"1.31"`. atomd tries the exact locale, its language, then
`en`. It falls back to the first inline translation as written, or the
first catalog containing the key in locale filename order. If no catalog
has the key, atomd displays the key without its percent signs. Manifest
text follows the app's language live. Menu objects can set a `title` or
inherit the command or submenu title.

`atomd plugin check` requires every manifest message key in `i18n/en.json`
and warns about missing keys in the other catalogs. To publish, the
generated `atomd/assets.ts` imports each catalog with `?url` so NSH
includes them in the signed package. Development folders hold the
catalogs at `i18n/<locale>.json`. Each catalog is at most 256 KiB.

The SDK (`"atomd"`) exports `t(key, vars?)`. It uses `host.params.locale`
and the catalogs atomd passes as `host.params.i18n`. Use `%{name}` for
substitutions; with `count: 1`, a catalog's `key.one` (when it has one)
is used instead of `key` ("1 word"). Redraw dynamic UI on
`atomd.app.changed` in the background or a TSX panel.
