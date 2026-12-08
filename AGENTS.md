# Developing this atomd plugin

Reply in the user's language. Put user-facing strings in the plugin's
`i18n/` catalogs, with at least `en` and the user's language. Keep code
identifiers in English.

atomd runs plugins in QuickJS, with no browser DOM or Node.js. Import
`host` from `nsh`. Use `host.call` for a promise, `host.post` for a
message without a reply, and `host.on` to listen for events. Draw UI with
declarative views or NSH TSX panels.

Declare host capabilities in `nsh.json`. Set `minApi` in `manifest.json`
to the highest plugin API level you use. The generated `llms-full.txt`
lists host names, types, grants and API levels.

## Edit and verify

Run these commands from the plugin folder. Create a test vault and put a
Markdown file in it before running a command that needs an open note.

~~~sh
atomd plugin check --fix --json
atomd plugin test
atomd plugin build --out ./dist
atomd plugin run ./dist --vault /path/to/test-vault --open Example.md --command dinox-import.sync
~~~

Check the JSON lines from `run` for renders, notices, status items, vault
writes and console entries. For a running desktop app, turn on Developer
mode and use `atomd plugin logs <id> --json`.

## Files

| File | Purpose |
| --- | --- |
| `App.tsx` | Background entry: the import run, settings page |
| `src/dinox.ts` | Dinox OpenAPI client and note rendering (pure) |
| `atomd-assets.ts` | Generated from `manifest.json`; do not edit |
| `manifest.json`, `manifest.schema.json` | Contributions, plugin identity and editor validation |
| `nsh.json` | NSH entry, build number and capabilities |
| `atomd.ts`, `atomd-ui.tsx` | Typed host helpers and themed panel components (`atomd plugin sync` overwrites them) |
| `atomd-api.d.ts`, `atomd-icons.d.ts` | Generated types |
| `App.test.tsx`, `atomd-test.ts` | Tests and an in-memory host |
| `llms.txt`, `llms-full.txt` | Reference index and full reference |

## Porting from Obsidian or SiYuan

There is no compatibility layer: port to native atomd calls.

1. Look up each API the plugin uses in `llms-full.txt` ("Porting from
   Obsidian" / "Porting from SiYuan"), or with the MCP `api_lookup` tool
   (`addRibbonIcon`, `processFrontMatter`, `fetchPost` …).
2. Move commands, ribbon items, views and settings into `manifest.json`;
   handle them by id in `App.tsx`.
3. Rewrite DOM UI as declarative views or a TSX panel with `atomd-ui.tsx`.
   Where a row says there is no equivalent, use its workaround or drop the
   feature and say so.
4. Loop: `atomd plugin check --fix` (it grants the host names it finds
   in `nsh.json`), `atomd plugin test`, `atomd plugin run`.

## Common fixes

- For `ERR_ACCESS_DENIED`, run `atomd plugin check --fix`; for a computed
  host name, add its capability to `nsh.json` by hand. Then rebuild. In the desktop app, approve the changed grant in Settings.
- For mismatched ids or versions, edit `manifest.json` and run
  `atomd plugin check --fix`. It also raises `minApi` for literal host
  names it finds. Check computed names against the reference.
- For a missing panel bundle, check the view's `source` and `entry` and
  rerun `atomd plugin build`.
- For `sdk/stale`, run `atomd plugin sync`. Keep your own code out of the
  files it overwrites.
- For a command that never fires, check its manifest id, its `when`
  condition and the id handled in `App.tsx`.
