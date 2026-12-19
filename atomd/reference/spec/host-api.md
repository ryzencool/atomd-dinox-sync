# Host API

Calls (`host.call(name, data)`, answered) and posts (`host.post`, not
answered):

| Name | Data | Result |
|---|---|---|
| `atomd.vault.files` | `{where?, select?, sort?, limit?, cursor?, total?}` | `{rows, next, total?, ready}`: a page of the vault's files, Markdown or not, from atomd's index (API 1.60; below, Querying files) |
| `atomd.vault.tasks` | `{where?, select?, sort?, limit?, cursor?, total?}` | `{rows, next, total?, ready}`: a page of the tasks in the vault's Markdown files (API 1.60; below, Querying tasks) |
| `atomd.vault.status` | | `{ready, files, markdown}`: whether atomd's vault index is complete, and how many files and Markdown files it holds (API 1.60) |
| `atomd.vault.read` | `{path, encoding?}` | `{path, size, hash, text}`: any file, `text` as UTF-8 (a file that isn't UTF-8 rejects); with `encoding: "base64"`, `data` in place of `text`. An open document is read as the user sees it (unsaved edits included). Rejects when there is no such file (API 1.60; below, Files) |
| `atomd.vault.create` | `{path, text \| data \| from}` | `{path, size, hash}`: a new file and its folders, from UTF-8 `text`, base64 `data` or `from`, a file of its own folder. Rejects when the file exists. It isn't opened (API 1.60) |
| `atomd.vault.write` | `{path, text \| data \| from, ifHash?}` | `{path, size, hash}`: replaces a file's whole content, an open document's through its editor (one undo step). Rejects when there is no such file; with `ifHash`, rejects with `ERR_CONFLICT` when the file changed since that read (API 1.60; below, Files) |
| `atomd.vault.edit` | `{path, edits: [{find, replace}], ifHash?}` | `{path, size, hash}`: changes a text file in place; each `find` must occur once. An open note changes only in the blocks that differ, as one undo step, the rest of the file byte for byte; `ifHash` as `write` (API 1.60) |
| `atomd.vault.stat` | `{path}` | `{path, isFile, isFolder, size, mtime, created}`, or `null` when nothing is there (`created` API 1.60) |
| `atomd.vault.metadata` | `{path}` | `{frontmatter, frontmatterError?, frontmatterPosition, headings: [{level, text, line, position}], links: [{target, text, subpath?, line, original, position}], embeds: […as links], blocks: [{id, line, position}], tags, inlineTags: [{tag, position}], tasks: [{text, done, line, position}], sections: [{type, position}], listItems: [{parent, task?, position}]}` of a Markdown file as the user sees it, `null` for any other file (API 1.60; below) |
| `atomd.vault.links` | `{from?, to?, limit?, cursor?}` | `{edges: [{from, to, count}], unresolved: [{from, name, count}], next, ready}`: the links of file `from`, the links to file `to`, or, with neither, a page of the vault's whole link graph (API 1.60; below) |
| `atomd.vault.resolve` | `{from, links: [string]}` | `{links: [{path, subpath?, line?}], ready}`: where each link in Markdown file `from` leads (API 1.60; below) |
| `atomd.vault.tags` | `{prefix?}` | `[{tag, count}]`: the vault's tags, without `#`, and how many files have each, the most used first; with `prefix` only those starting with it, case folded (API 1.60) |
| `atomd.vault.search` | `{query, limit?, snippets?}` | `{hits: [{path, title, score, snippet?: {text, marks}}], ready, enabled}`: the notes whose text has `query`, the best first, at most `limit` (default 20, at most 100), from atomd's full-text index (core plugin Full-text search), shared by every plugin rather than built again by each (API 1.60). The query as atomd's search reads it: words in any order, `"…"` a phrase, `-word` left out, the last word matching the start of words, any language (Chinese, Japanese, Korean and Thai without spaces; traditional and simplified Chinese alike; case, accents and full-width forms folded). `snippet` (unless `snippets: false`): the line found, `marks` the `[from, to]` of what was found in it, in UTF-16 units as JavaScript counts. `ready: false` while it is first indexing (hits so far); `enabled: false` with no hits while the core plugin is off |
| `atomd.vault.setFrontmatter` | `{path, set?, remove?}` | `null`. Changes a Markdown file's front matter, as Obsidian's `processFrontMatter` (API 1.60; below) |
| `atomd.vault.setTask` | `{path, line, status?, text?, expect?, doneDate?}` | `null`. Updates one task of a Markdown file in the editor or on disk (API 1.60, below under Querying tasks). Granted by name |
| `atomd.vault.attach` | `{to, name, data?, from?, mime?}` | `{path, link, markdown}`: a new attachment of Markdown file `to`, from base64 `data` or `from`, a file of its own folder (API 1.60; below, Files) |
| `atomd.vault.relink` | `{path, from, to}` | `{path, count, hash}`: in note `path`, the links, images and embeds that lead to `from` (a vault path, or an `http(s)` address as written) lead to `to` instead (a vault path or an `http(s)` address); `count` of them changed (API 1.67; below, Attachments added) |
| `atomd.editor.read` | | `{path, text, hash, selection}` of the document open in the editor as typed (unsaved edits included), `selection` the selected text or `null`; `null` when none is open (API 1.60) |
| `atomd.data.download` | `{url, to, sha256?, headers?}` | `{path, size, sha256}`: the file at `url` (one its `network` capability allows, redirects included) written to `to` in its own folder, `${dataDir}` (API 1.60; below, Large data). Streamed to disk, never through the JS heap; with `sha256` it rejects any other file. 1 GB at most |
| `atomd.data.unzip` | `{from, to, include?}` | `{files, bytes}`: the zip `from` unpacked into the folder `to`, both in its own folder; `include` keeps the entries matching one of its globs (`*` within a name, `**` across). 2 GB unpacked at most (API 1.60) |
| `atomd.data.pick` | `{to, title?, filters?, multiple?}` | `[{path, name, size}]`, or `null` when cancelled: the system's open dialog, the picked files copied into the folder `to` of its own folder (API 1.60; below, Large data). `filters` is `[{name?, extensions}]` (`["zip"]`); `multiple` lets the user pick several. 2 GB a file at most |
| `atomd.ui.render` | `{view?, leaf?, content}` | replaces what the sidebar, tab or other spec view shows. Use `view: "settings"` while its spec settings page is open (API 1.27). |
| `atomd.ui.notify` | `{message}` | a toast |
| `atomd.vault.rename` | `{from, to}` | `{path, updated: [path]}`. Renames a note or (API 1.19) any other file: a table, a plugin's file, an attachment; a note stays a note (`.md`) and nothing else becomes one. Rejects when `to` exists. A note's attachment folder and own links follow; the links to the file in other notes follow too (below), which `updated` lists. The tab showing it follows (an open note or table keeps its unsaved edits), and a plugin's file tab hears `view.renamed`. In API 1.26, accepts a folder and answers `{path, updated: number}`, counting notes whose links changed. |
| `atomd.ui.setMenu` | `{submenu, items}` | `null`. The items of one of its submenus, `[{id, title, icon?, checked?, disabled?}]` (at most 100; `null` or `[]`: none) (API 1.18; below, Menus) |
| `atomd.ui.modal` | `{id, title, spec?, view?, data?, size?, width?, height?, buttons?}` | `{button, values, state?, value?}` or `null`: a dialog of its own spec, or of its TSX panel `view` (API 1.18; `view`, `data`, `size`, `height`, `value` API 1.35; below, Modals) |
| `atomd.ui.closeModal` | `{id, button?, value?}` | `null`. Closes its modal `id`; `value` (API 1.35) is what it answers with (API 1.18) |
| `atomd.commands.list` | | `[{id, title, plugin, available}]`: atomd's commands and those of the on plugins (API 1.29; below, Running commands) |
| `atomd.pins.list` | | `{enabled, pins: [{path, folder}]}`: the notes and folders the user pinned (core plugin Pinned), in the sidebar's order; `enabled: false` and none while Pinned is off (API 1.59) |
| `atomd.commands.run` | `{id}` | `true`, or `false` when the command's `when` doesn't hold. Runs atomd's command or another plugin's as the user would, as Obsidian's `executeCommandById` (API 1.29). Granted by name. |
| `atomd.context.set` | `{key, value}` | `null`. One of its context keys for commands' `when` (above, Command conditions) |
| `atomd.editor.insert` | `{path, text}` | `null`. Inserts at the open note's cursor, over the selection, as one undo step. Text with a line break is read as Markdown and pasted as blocks. Rejects when `path` isn't an open note. |
| `atomd.workspace.open` | `{path, line?, heading?}` | `null`. Opens the note and puts the cursor at the start of the block holding `line` (0-based, as `vault.metadata` counts), or of its first top-level heading whose text is `heading`. Rejects when there is no such note. |
| `atomd.settings.get` | | `{key: value}`: each of its settings, the default where none is set |
| `atomd.settings.set` | `{key, value}` | `null`. Rejects an unknown key or a value of the wrong type. Sends no `settings.changed`. |
| `atomd.storage.get` | `{key, scope?}` | the value, `null` when the key holds none (API 1.21; below, Plugin data). Every plugin has `storage.*` for its own data, undeclared |
| `atomd.storage.set` | `{key, value, scope?}` | `null`. `value` is any JSON, at most 1 MB; `null` deletes the key |
| `atomd.storage.delete` | `{key, scope?}` | `null` |
| `atomd.storage.list` | `{prefix?, after?, limit?, values?, scope?}` | `{entries: [{key, value?}], next}`: keys in order, those starting with `prefix`, after `after`; `limit` 100, at most 1000; `next` is the `after` of the next page, `null` at the end; `values: true` brings the values |
| `atomd.storage.batch` | `{ops: [{op: "set", key, value} \| {op: "delete", key}], scope?}` | `null`: all of them or none, at most 1000 |
| `atomd.storage.usage` | `{scope?}` | `{bytes, limit}` |
| `atomd.ui.menu` | `{items: [{id, label, icon?, checked?, disabled?, danger?} \| {separator: true}], at?}` | the `id` of the item chosen, or `null` when the menu closed without a choice (API 1.38). atomd's own menu (a sheet on a phone): from a panel at `at`, a point of the panel (`e.pagePosition` of the press that asked for it), else at the top of the window. One per panel: a new one closes the last, which answers `null`. At most 200 items |
| `atomd.ui.fileMenu` | `{path, inside?, at?}` | `null` as it closes (API 1.43). atomd's own menu of the file or folder at `path` (`""` the vault's top), the one its row in the sidebar has, other plugins' `file` menu entries in it; with `inside`, what can be made in folder `path`, as a right click on the sidebar's empty space shows. Its items act themselves. From a panel at `at` (`e.pagePosition` of an `onContextMenu`), else at the top of the window; one per panel, as `ui.menu`. Desktop only: it fails where atomd has no file menus |
| `atomd.voice.models` | | `[{id, name, provider, stt, tts, listen, local}]`: the speech models there are (API 1.45; below, Voice). `id` is what `model` takes |
| `atomd.voice.transcribe` | `{from?, path?, model?, lang?, timestamps?, prompt?}` | `{text, lang?, durationMs?, segments: [{startMs?, endMs?, text}]}`: the audio `from` (a file of its own folder) or `path` (a file of the vault, if it may call `atomd.vault.read`) as text. 100 MB at most |
| `atomd.voice.speak` | `{text, model?, voice?, rate?, format?, to?}` | with `to` (a file of its own folder), `{path, size}` once the audio is written there; without, `{id}` at once, then it is read aloud and `atomd.voice.ended` follows. 16 KB of text at most |
| `atomd.voice.stop` | `{id}` | `null`: its speech `id` stops (`voice.ended`, `reason: "stopped"`) |
| `atomd.voice.listen.start` | `{model?, lang?, partial?, maxMs?}` | `{session, model}`: the microphone listens (the system asks the user the first time); what is said comes as `voice.partial` and `voice.final`. One session in the app at a time (`ERR_MIC_BUSY`); `maxMs` 5 minutes, at most 30 |
| `atomd.voice.listen.stop` | `{session}` | the transcript, as `transcribe`'s, once the last of what was said is recognized |
| `atomd.voice.listen.cancel` | `{session}` | `null`: it ends now, what was not reported dropped |
| `atomd.voice.record.sources` | | `["mic", "system", "both"]`: what this device records (API 1.48; below, Voice) |
| `atomd.voice.record.start` | `{source?, model?, lang?, maxMs?}` | `{session, model, source}`: a recording starts (`source` default `mic`; `system` and `both` ask the user first, once per plugin); its text comes as `voice.partial` and `voice.final`, how it goes as `voice.record.status`. One in the app (`ERR_MIC_BUSY`); `maxMs` 4 hours, at most 12; `model: "none"` only records |
| `atomd.voice.record.pause` | `{session}` | `null` |
| `atomd.voice.record.resume` | `{session}` | `null` |
| `atomd.voice.record.stop` | `{session, to?}` | `{text, segments, audio?: {path, size, durationMs}}` once the last of it is recognized; with `to` (an `.m4a` of its own folder) the recording is kept there, else deleted |
| `atomd.voice.record.cancel` | `{session}` | `null`: it ends now, the recording deleted |
| `atomd.audio.apps` | | `[{pid, id, name, input, output}]`: the other apps using audio now, taking `input` (a microphone) or playing `output` (API 1.51; docs/voice.md, Apps using audio). `id` is the bundle id on macOS; empty where atomd can't tell (macOS 14+ only for now) |
| `atomd.ai.models` | `{kind?}` | `[{id, name, provider, tools, vision, reasoning, context?}]`: the user's models that chat (API 1.50; docs/ai.md, Chat). `id` is what `model` takes. With `kind: "embed"` (API 1.68), `[{id, name, provider}]`: the models that make vectors |
| `atomd.ai.chat` | `{messages: [{role, content}], model?, maxTokens?, temperature?, json?, stream?}` | `{text, model, usage?: {input, output}}` once the reply is whole; with `stream`, `{id}` at once, the reply then coming as `ai.delta` and `ai.done`. `model` default the user's chat default, else the first (docs/ai.md, Default models); `json` asks for a JSON object. 4 at once, 400,000 characters at most. The key never reaches the plugin. A turn's `content` is its text, or (API 1.68) a list of parts: `{type: "text", text}` and, in a user turn, `{type: "image"}` with base64 `data` and its `mime`, or a file, `from` its own folder or `path` in the vault (with `atomd.vault.read`); 8 images a chat, 20 MB each, for a model that sees (`vision`): the chat default when it sees, else the first such, when none is named, else `ERR_INPUT` |
| `atomd.ai.cancel` | `{id}` | `null`: its chat `id` stops (`ai.done` with `ERR_CANCELLED`) |
| `atomd.ai.embed` | `{input, model?, dimensions?}` | `{vectors, model, usage?: {input}}`: `input` (a text, or up to 256) as vectors, one for each in its order, from an embedding model of Settings → AI (API 1.68; docs/ai.md, Embeddings). `model` default the user's embedding default, else the first (`ai.models {kind: "embed"}`); vectors of two models don't compare, so keep the `model` with them and make them again when it changes; `dimensions` asks for shorter vectors where the model makes them. OpenAI's protocol (and those that copy it, Azure) and Gemini's; others `ERR_UNSUPPORTED`. 400,000 characters at most, counted with its chats (4 at once) |
| `atomd.db.exec` | `{sql, params?, db?}` | `{changes, lastId?}`: runs SQL on its own SQLite database `db` (`"main"`), `<dataDir>/<db>.sqlite`. Without `params`, several statements at once |
| `atomd.db.query` | `{sql, params?, db?, limit?}` | `{columns, rows, more}`: the rows as arrays, `limit` 1000, at most 10000 and 8 MB as JSON; `more` when there were more |
| `atomd.db.batch` | `{sql, rows, db?}` | `{changes}`: one statement run for each list of parameters in `rows` (at most 10000), all in one transaction |
| `atomd.plugins.call` | `{plugin, method, args?, timeout?}` | what the other plugin's method answered (API 1.22; below, Plugins calling plugins). Requires the matching exact `atomd.plugins.call:<plugin>:<method>` capability |
| `atomd.plugins.reply` | `{id, result?, error?}` | `null`: the answer to an `atomd.plugins.called`. Granted by `contributes.api` |
| `atomd.plugins.emit` | `{topic, data?}` | `{heard}`: how many running plugins heard it. Granted by `contributes.events` |
| `atomd.plugins.list` | | `[{id, installed, on, name?, version?, methods?, events?}]`: the plugins named in its exact call or listen grants, and what each has for it |
| `atomd.ui.prompt` | `{title, placeholder?, value?, multiline?, confirmLabel?}` | the text, or `null` when cancelled |
| `atomd.ui.confirm` | `{title, message?, confirmLabel?, danger?}` | `true`, or `false` when cancelled |
| `atomd.ui.pick` | `{title?, placeholder?, items: [{id, label, detail?, icon?}]}` | the chosen item's `id`, or `null` when cancelled. At most 5000 items, filtered fuzzily as the user types. |
| `atomd.ui.status` | `{id?, text, tooltip?, icon?}` | posted: one of its items in the status bar; `{text: null}` (or no `text`) removes it. `id` (API 1.23) names one of up to 4 items; without it, its first |
| `atomd.vault.delete` | `{path}` | `null`, once the note (API 1.23: or a folder, with all in it) is in the trash (below). Rejects when there is no such note or folder. Only by name (above). |
| `atomd.vault.createFolder` | `{path}` | `{path}`: a new folder, and those above it (API 1.23). Rejects when the path exists |
| `atomd.vault.rows` | `{path, table?, view?, where?, sort?, limit?, offset?}` | `{rows: [{id, title, note?, cells: {<field id>: value}}], fields: [{id, name, type, options?, readOnly}], total}`: a data table's rows, `table` a file's other table by name or id, `view` a view's filter and sort (by name), `where` cells by field id that must hold the values, `sort` field ids (`{field, desc}`). Only for tables its shown blocks' inputs bind, or any with `vault.read` (API 1.64; below, Blocks) |
| `atomd.vault.addRow` | `{path, table?, values?, before?}` | `{id}`: a new row, cells by field id, before row `before` (else last). Only for tables bound with `access: "write"`, or any with `vault.write` (API 1.64) |
| `atomd.vault.updateRow` | `{path, table?, row, values}` | `null`: row `row`'s cells changed, by field id (`null` empties); in a note table, its note's properties. As `addRow`, one undo step in an open table (API 1.64) |
| `atomd.vault.deleteRow` | `{path, table?, row}` | `null`: row `row` gone; a row that is a note is refused (delete the note). As `addRow` (API 1.64) |
| `atomd.vault.moveRow` | `{path, table?, row, before?}` | `null`: row `row` placed before row `before`, or last. As `addRow` (API 1.64) |
| `atomd.vault.setSection` | `{path, heading, text, level?, create?}` | `null`: `text` put under heading `heading` (no `#`) of note `path`, in place of what was there up to the next heading as high; the heading (`level`, 2: `##`) and the note are made when missing unless `create` is `false`. The UI spec's `setSection` action (API 1.64) |
| `atomd.ui.setBlockState` | `{key, state}` | `null`: what instance `key` of its block keeps where it is placed (in the table's view, in the note's block), at most 16 KB as JSON (API 1.64) |
| `atomd.export.done` | `{seq, data?, from?, error?}` | `null`: its answer to `atomd.export.run` `seq`: the file in base64 (`data`), a file of its own folder (`from`), or why it could not make it (`error`). Granted by `contributes.exporters` (API 1.67; below, Exporters) |
| `atomd.export.block` | `{seq, items: [{key, src?, text?}]}` | `null`: its answer to `atomd.export.block` `seq`: a `data:` picture (`src`) or text for each of its blocks it draws in the export. Granted by `contributes.codeBlocks` or `blocks` (API 1.67; below, Blocks in exports) |
| `atomd.vault.periodic` | `{period?, date?, create?}` | `{path, exists, created}`: the vault path of the note of the day (`period` `week`, `month`, `quarter`, `year`) `date` (`YYYY-MM-DD`, today when not given) is in, where Daily notes (Periodic notes) puts it; with `create`, made from its template when it isn't there. `null` while that period's notes are off (API 1.63) |
| `atomd.canvas.read` | `{path}` | `{path, rev, nodes, edges}`: a whiteboard (`.canvas`, JSON Canvas 1.0) as the file has it, fields of others' kept; `rev` names this version (API 1.42) |
| `atomd.canvas.apply` | `{path, rev?, ops}` | `{rev, ids}`: changes to a whiteboard, all of them or none, at most 500: `addNode {node}`, `addEdge {edge}` (a new id unless it names an unused one), `updateNode` / `updateEdge {id, set?, remove?}` (`null` in `set` removes a field; `id`, a node's `type`, `x`, `y`, `width`, `height` and an edge's ends stay), `removeNode {id}` (its edges with it), `removeEdge {id}`. `ids` has the id each op made or touched. Refused when `rev` is given and the file changed since. An open whiteboard shows the change at once, and its Undo takes it back as one step (API 1.42) |
| `atomd.vault.copy` | `{from, to}` | `{path, size}`: a file copied to a new path, its folders made (API 1.23). A note's copy ends in `.md`, and only a note's. Rejects when `to` exists |
| `atomd.app.openUrl` | `{url}` | `null`: an `https`, `http` or `mailto` link opened in the browser (mail app) (API 1.23); any other scheme rejects |
| `atomd.ui.decorateFiles` | `{set?, files: {path: {icon?, glyph?, color?, badge?, tooltip?}} \| null}` | `null`: replaces its set `set` (default `""`) of marks on the sidebar's files and folders (API 1.23; below, Marks in the sidebar). `glyph` (API 1.62) stands in for the row's own icon, and a note's tab's: an emoji, or a vault picture |
| `atomd.ui.setLook` | `{set?, tokens: {token: value \| {light, dark}} \| null}` | `null`: replaces its set `set` of the window's look for the moment, over the user's own (this window only, never saved; gone when the plugin stops). Tokens: `texture-window`, `texture-page`, `texture-sidebar`, `texture-blend`, `texture-opacity`, `surface-window`, `surface-sidebar`, `surface-page`, `page-inset`, `page-radius`, `page-max-width`, `page-top`, `shadow-page` (docs/theming.md 13, 14); a `texture-*` is a vault picture `{image: path}`, or `"none"` (API 1.62) |
| `atomd.editor.replaceSelection` | `{path, text}` | `null`. Replaces the open note's selection with `text` (inserts it at the cursor when nothing is selected), as one undo step; text with a line break is read as Markdown and pasted as blocks, as `editor.insert`. Rejects when `path` isn't an open note. |
| `atomd.ui.math` | `{key, src, width, height, baseline?}` or `{key, error}` | posted: the picture of the formula `atomd.math.render` asked for (API 1.67; below, Formulas). atomd refuses and logs a picture that can't be shown or a key it hasn't asked this plugin to draw. |
| `atomd.ui.block` | `{key, spec}` | posted: what the code block or embed (API 1.27) with `key` shows. `spec` is a UI spec (Views), at most 500 elements. atomd refuses and logs a spec that isn't valid or a key it hasn't asked this plugin to draw. |
| `atomd.ui.check` | `{spec}` or `{path}` | `{problems, layout}`: what is wrong in a UI spec (an object, or its JSON text) or a `.ui.json` file in the vault: `problems` the catalog's (types, props, state paths, actions, as docs/ui-specs.md, Validation), `layout`, for a file shown, its elements running past the screen's edge or squeezed to nothing where it shows. For an AI writing specs, as atomd's own repair loop does (API 1.55). Granted by name |
| `atomd.ui.catalog` | | `{prompt}`: the UI spec catalog as atomd tells an AI: its types, props, actions, rules and the components and actions of the plugins that are on (API 1.55). Granted by name |
| `atomd.ui.toolbar` | `{item, icon?, title?, active?, disabled?, hidden?, open?}` | posted: the state of one of its toolbar items (below, Toolbars). A plugin with `toolbarItems` may post it without declaring it. |
| `atomd.editor.selection` | `{path}` | `{path, from, to, empty, text, markdown, marks, block, inTable, cells, size}` of the open note's selection (below, Toolbars). Rejects when `path` isn't an open note. |
| `atomd.editor.exec` | `{path, command, args?}` | `true` when the editor command ran (Tiptap's catalog: `toggleMark`, `setHeading`, `toggleBulletList`, `undo`…), `false` when it couldn't. Rejects when `path` isn't an open note. |
| `atomd.workspace.openView` | `{view, state?, focus?}` | `{leaf}`: opens one of its views in a tab (above, Views in tabs) |
| `atomd.workspace.closeView` | `{leaf}` | `null`. Closes one of its tabs (above) |
| `atomd.workspace.leaves` | | `[{leaf, view, title, visible, focused}]`: its tabs (above) |
| `atomd.view.setState` | `{leaf, state}` | `null`. What its tab keeps to come back (above) |
| `atomd.view.setTitle` | `{leaf, title?, icon?}` | `null`. Its tab's title and icon (above) |
| `atomd.view.setHeader` | `{leaf, header}` | `null`. The bar at the top of a panel's tab, drawn by atomd (API 1.39; Panels, The tab's bar): `header` is `{crumbs?, status?, actions?}`, or `null` for none. Rejects over 6 crumbs or 8 actions, an action without `id` or `icon` |
| `atomd.view.setContext` | `{leaf, context}` | `null`. What its tab shows, for `workspace.context` (above) |
| `atomd.workspace.moveLeaf` | `{leaf, placement}` | `null`. Moves a tab between the main area and the docks (above) |
| `atomd.workspace.popOut` | `{leaf, onTop?}` | `null`. Moves one of its tabs to a window of its own, kept on top when the user allows it (above; API 1.49) |
| `atomd.panel.post` | `{data, view?, leaf?}` | posted: a message between its panels and its background engine (above, Panels). A plugin with panels gets it without declaring it. |
| `atomd.suggest.items` | `{seq, items: [{label, detail?, icon?, insert?, id?}]}` | `null`. The items for the query `seq` of `atomd.suggest.query` (below, Suggestions as you type); called or posted. A plugin with `contributes.suggest` gets it without declaring it. |
| `atomd.editor.setSelection` | `{path, from, to?, scroll?, focus?}` | `{from, to}`: selects `from`..`to` (a cursor without `to`), positions as `editor.selection` gives them, each end moved to the nearest text; scrolls it into view and focuses the editor unless `scroll`/`focus` is `false`. Rejects a range outside the note, or when `path` isn't an open note |
| `atomd.editor.visibleRange` | `{path}` | `{from, to}`: the positions of the first and last text the open note's editor shows, as `editor.selection` gives them (the editor last scrolled, when two show the note); `null` before it is laid out (API 1.70). Rejects when `path` isn't an open note |
| `atomd.workspace.get` | | `{rev, layout, leaves, focus, lastNote, lastDocument, visible, presentation}`: every tab and split (API 1.15; `docs/workspace.md`, Workspace API). `layout` is NSH's `DockAreaState` (the center and the docks, each tab by its leaf id); `leaves` is `{id: {view, title, role, pinned, fixed, shown, path?}}`, `path` for a note's. `lastDocument` (API 1.32): the document tab focused last, of any `role: "document"` view; `visible`: the tab each group of the main area and the open docks shows. No leaf's `state`, its own neither. `rev` moves on with every change |
| `atomd.workspace.apply` | `{rev, ops}` | `{rev, leaves}`: changes any tabs and splits, all `ops` or none (API 1.15; `docs/workspace.md`, Changing). `rev` is the one `get` answered; if the workspace moved on since, it rejects with `ERR_STALE`: read again. `ops` (200 at most) are `addPanel`, `closePanel`, `movePanel`, `selectPanel`, `setPinned`, `setDockOpen`, `setDockSize`, `setLayout`; `leaves` has the leaves its `addPanel`s made, in order. Only by name (above) |
| `atomd.workspace.context` | | `{focus, document, visible, open}`: what the user is looking at (API 1.32; `docs/chat.md`, 10). `focus` is the focused tab `{leaf, view, role, title, file?}`; `document` the current document (`lastDocument`) and `visible` the tab each group shows, each with its `context`: what the tab said with `view.setContext`, or for a note `{title, file, selection?: {kind: "text", label, text, truncated, from, to}}` (the selected text, 4 KB at most); `open` lists every tab without context; `selectedFiles: {source, paths} | null` (API 1.59) the files the user has selected and where (`source`: `"sidebar"`), vault-relative paths, a folder as its folder, 1000 at most; `null` until the user selects. A companion view (a chat in a dock or a tab) never becomes `document`. Read when asked; nothing is gathered while no plugin asks |
| `atomd.agent.update` | `{chat, updates}` | what the agent did to chat `chat` (one it was sent): upserts keyed by the agent's ids, applied in order, 64 and 256 KB at most a call. `{type: "message", id, role?, content?, append?: {text?, thinking?}, model?, usage?}`; `{type: "message", id, role: "user", of}` names the user message atomd wrote; `{type: "tool", id, name?, title?, kind?, status?, input?, output?, append?}`; `{type: "plan", entries}`; `{type: "usage", used?, size?, cost?}`; `{type: "info", title?}`; `{type: "state", state: "running" \| "idle" \| "requires_action" \| "unknown", stopReason?, error?}`. Fields left out stay, `null` clears (API 1.33) |
| `atomd.agent.ask` | `{chat, title, description?, subject?, options: [{id, name, kind}]}` | `{outcome: "selected", optionId}` or `{outcome: "cancelled"}`: a question card in the chat, answered when the user picks, cancelled when they stop the work or close the chat (API 1.33) |
| `atomd.agent.setState` | `{chat, state}` | `null`. What the agent keeps of the chat (its session id…; 16 KB as JSON at most), stored in the chat and sent back with the next prompt (API 1.33) |
| `atomd.agent.register` | `{id, title, icon?}` | `null`. Offers one more agent while running (16 a plugin at most, declared ones included); gone when the plugin stops (API 1.33) |
| `atomd.agent.unregister` | `{id}` | `null`. Takes back an agent it registered (API 1.33) |
| `atomd.agent.hookReply` | `{id, result?, error?}` | `null`. Answers `atomd.agent.hook` `id`: `result` as the hook takes it (`null`: no change), or `error` (Extending atomd's agent; API 1.56) |
| `atomd.agent.toolUpdate` | `{id, partial}` | `null`. What tool `id` has done so far (`{content}`), shown on its card (API 1.56) |
| `atomd.agent.send` | `{chat, text, deliverAs?}` | `null`. `text` goes to chat `chat` of atomd's agent as the user's message: it starts the agent, or joins at its next turn while it works. The chat must be open with atomd's agent. Granted by name only (API 1.56) |
| `atomd.agent.tools` | `{chat}` | `{all: [{name, description, parameters, plugin?, writes}], active}`: the tools atomd's agent may have in chat `chat`, and those on. Granted by name only (API 1.56) |
| `atomd.agent.setActiveTools` | `{chat, tools}` | `null`. Only `tools` are on in chat `chat` from its next run, until the chat closes. Granted by name only (API 1.56) |
| `atomd.agent.appendEntry` | `{chat, customType, data?}` | `null`. Keeps `data` (64 KB at most) with chat `chat` as an `entry` line, never sent to a model (pi's `appendEntry`). Granted with `agentHooks` and the like (API 1.56) |
| `atomd.agent.entries` | `{chat, customType?}` | `[{customType, data, ts}]`: the entries this plugin kept with chat `chat`, oldest first, the latest 1000 (API 1.56) |
| `atomd.agent.models` | — | `{all: [{id, name, provider, reasoning, plugin?}], current}`: the models atomd's agent may use, and the one it uses. Granted by name only (API 1.56) |
| `atomd.agent.setModel` | `{model}` | `null`. atomd's agent uses `model` (an `id` of `atomd.agent.models`; `null`: the first) from its next run, as when picked in a chat (pi's `setModel`). Granted by name only (API 1.56) |
| `atomd.review.propose` | `{path, text \| edits, ifHash?, reason?}` or `{path, before, reason?}` | `{changed}`. Writes the note as `vault.write` or `vault.edit` does, the change waiting for the user's review; with `before` (the note's text before), claims what someone else already wrote. Below, Changes for review (API 1.57) |
| `atomd.review.list` | `{path?}` | `{version, changes: [{id, source, reason?, from, to, old, new}]}`: the note's changes waiting for review, positions as `editor.decorate` takes them at `version`; without `path`, `{notes: [{path, sources}]}` (API 1.57) |
| `atomd.review.settle` | `{path, accept, ids?}` | `null`. Accepts (or rejects) the note's changes `ids`, all without them, as the user would (API 1.57) |
| `atomd.workspace.decorate` | `{leaf, badge?, color?, icon?, tooltip?}` | `null`. Marks any tab (API 1.15): `badge`, up to 8 characters after its title; `color`, a theme token (`primary`, `destructive`, `success`, `link`, `marker`, `muted-foreground`) for its glyph and badge; `icon` in place of its own; `tooltip`, a line under its title. A tab has one mark, the last one set; `{leaf}` alone takes it away. Marks go with their tab, and when the plugin stops. Not saved |
| `atomd.editor.replaceRange` | `{path, from, to, text}` | `null`. Puts `text` over `from`..`to` (positions as `editor.selection` gives them), as one undo step; text with a line break is read as Markdown, as `editor.insert`. Rejects a range outside the note, or when `path` isn't an open note. |
| `atomd.editor.textblocks` | `{path}` | `{version, blocks: [{from, type, text}]}`: each text block of the open note (API 1.16). `from` + an index in `text` is a position, as `editor.selection` gives them: both count UTF-16 units, as JS strings do, and a link or formula in the text is one U+FFFC. Rejects when `path` isn't an open note |
| `atomd.editor.transaction` | `{path, version?, changes: [{from, to?, text?}], selection?: {from, to?}}` | `{version}`: the changes to the open note as one undo step (API 1.24); each puts `text` over `from`..`to` (an insertion at `from` without `to`, a deletion without `text`; text with a line break read as Markdown, as `editor.insert` reads it), then the selection where given (positions after the changes). Positions are of `version` (`editor.selection`'s, a command's `context.editor`), moved through the edits made since, or of now without it. Rejects overlapping changes, over 1,000 changes or 1 MB of text, and (`ERR_STALE`) a `version` too old or a range whose text was deleted since |
| `atomd.editor.paste` | `{seq, text?, handled?}` | `null`: its answer to a paste it took (API 1.24; below, Pastes and saves). Granted only by name |
| `atomd.editor.willSave` | `{seq}` | `null`: it is done with Save `seq` (API 1.24; below, Pastes and saves). A plugin with `contributes.willSave` may call it without declaring it |
| `atomd.sync.reply` | `{seq, data?, entries?, size?, folders?, error?}` | `null`: its answer to sync's request `seq` (API 1.67; below, Sync storages). Granted only by name |
| `atomd.link.preview` | `{seq, title?, spec}` | `null`: its preview of the link `seq` asked about, `spec: null` for none (API 1.24; below, Link previews). A plugin with `contributes.linkPreview` may call it without declaring it |
| `atomd.editor.decorate` | `{path, set?, version, marks}` | `null`. Replaces its set `set` (default `""`) of marks in the open note (API 1.16; below, Marks in the editor); `marks: []` clears it. Rejects a bad style, a range outside the note, a `version` too old (`ERR_STALE`), over 16 sets of its own or 5,000 marks in the note |
| `atomd.editor.setMargin` | `{path, margin, version, cards}` | `null`. Replaces the cards of its margin `margin` (`contributes.margins`) beside the open note (API 1.40; above, Margins); `cards: []` clears it. Rejects an undeclared margin, a range outside the note, a `version` too old (`ERR_STALE`), a card over 16 KB, a spec that isn't valid, or over 1,000 cards |
| `atomd.editor.setHeader` | `{path, header: {cover?: {image, height?}, background?: {image}, icon?: {emoji} \| {image}, actions?} \| null}` | `null`. What atomd draws above note `path`'s title: a cover picture across the top (a vault picture, `height` 80–480, 220 when not given), a picture behind the note in its tab only, the note's page a card over it (`background`, a vault picture), an icon before the title (an emoji, or a vault picture), up to 4 buttons over the title shown while the pointer is on them (always on the phone). atomd asks for it with event `atomd.editor.header {path}` when a view shows the note, and for every note in view when the plugin starts (SDK `onNoteHeader`); set it again when it changes. Kept while a view shows the note, dropped when none does; set for a note out of view, it is ignored. A press on the cover, the icon or a button is `atomd.view.event {view: "header", id: "cover" \| "icon" \| <button id>, action: "press", path}` (SDK `onNoteHeaderPress`). The first plugin (by id) with a cover, a background or an icon draws it, buttons side by side (API 1.62) |

Every path in the API, given or answered (`editor.read`, `editor.changed`
and `vault.changed` too), is from the vault's root with `/`
(`Folder/Note.md`): relative, with no `..` and no hidden part
(`.atomd/…`); others are rejected. So is a path through a symbolic link
that leads out of the vault or into a hidden folder (for a path not made
yet, its nearest folder that is): the vault's folder, links followed, is
the bound. On a disk that folds case or Unicode forms (macOS's), another
spelling of a path (`welcome.md` for `Welcome.md`) names the same file,
the open one included.

The one thing the data calls know is the *file*. A *Markdown file* (a
note) is one ending in `.md` or `.markdown`, any case; that is the
`markdown` field of a query, and the calls that read a note's structure
(`vault.metadata`, `vault.setFrontmatter`, `vault.setTask`) take only
those. An *open note* is one in any tab, focused or not (the `editor.*`
calls reach every one of them by its `path`; `editor.read` and the
`editor.*` events are the focused one's). What `vault.read`, `vault.write`
and `vault.edit` read and change is what the user sees: an open note is
read as in the editor (unsaved typing included) and written through it
(one undo step of its own, never merged with typing just before or after
it: Command+Z in the editor takes back exactly that edit), and so is an
open table; other files are read and written on disk (atomically), and
the file tree follows.

`vault.rename` (and a rename in atomd, unless Settings → General →
**Update links when renaming** is off) rewrites the links to the note in
every other note: `[[Old]]`, `[[Old|alias]]`, `[[Old#Heading]]`,
`[[Folder/Old]]`, `![[Old]]` and Markdown links (`[t](Old.md)`, relative
or from the root, URL-encoded or in `<…>`). Only the target changes: an
alias, a heading and the rest of the file stay byte for byte. A bare title
stays bare when the new title is unique in the vault, else it becomes the
path without `.md`; a Markdown link gets the new relative path. Links in
code are left alone. Only links that lead to the note change, read as
backlinks read them: a wikilink names a note without `.md` even when its
name has dots (`[[Release.2]]` is `Release.2.md`), and one with folders
(`[[Other/Alpha]]`) leads only to a note under them, never to an
`Alpha.md` elsewhere. A rewritten link always leads back to the renamed
note: when the short form would name another file (a file `Release.2`
beside a note renamed to `Release.2.md`), the link keeps `.md`
(`[[Release.2.md#Intro|see]]`), else it becomes the path from the root. The open note is changed through its editor (one undo
step), the others on disk (atomically).

`vault.delete` does what Delete in atomd's file tree does: the note goes
to the system trash (where there is none, it is deleted), with its own
attachment folder (`<Note>.assets/`), or the files in it no other note
uses. It doesn't ask: a plugin that wants a confirmation asks with
`atomd.ui.confirm` first. Deleting the open note closes it, as in atomd
(edits not yet saved are dropped).

`vault.metadata`: `frontmatter` is the front matter as typed JSON (strings,
numbers, booleans, `null`, lists and maps as YAML has them; a date is a
string), `{}` when there is none. When the YAML doesn't parse (or isn't a
map), `frontmatter` is `null` and `frontmatterError` says why; otherwise
there is no `frontmatterError`. `line` is 0-based in the
Markdown. `links` are `[[wikilinks]]` (`target` without `#heading` and
`|alias`, `text` the alias or `null`) and Markdown links to `.md` files
(`target` from the vault's root where it can be, `text` the link's text).
A wikilink's `subpath` is its `#heading` or `#^block`, with the `#`.
`embeds` are `![[embeds]]` (`text` the part after `|`, like `200` for a
size) and images with a local path (`target` from the vault's root, `text`
the alt text). `blocks` are block ids: `^id` (letters, digits, `-`) ending
a paragraph or list item, or alone in a paragraph after a block such as a
table; `line` is the line the `^id` is on. Nothing in code counts.
`tags` are the front matter's `tags` and the `#tags` in the text, without
`#`, each once.

Since API 1.17, as Obsidian's `CachedMetadata`: each item has a `position`,
`{start, end}`, each `{line, col, offset}`: 0-based, `col` and `offset` in
UTF-16 units as JS strings count, so `text.slice(start.offset,
end.offset)` is the item as written. A link's `original` is that text
(`[[Note#Top|alias]]`). `frontmatterPosition` covers the front matter with
its `---` lines (`null` when there is none). `inlineTags` are the `#tags`
in the text, each with its `#` and where it is. `sections` are the
top-level blocks in order, each with its `type`: `yaml`, `heading`,
`paragraph`, `list`, `code`, `blockquote`, `callout` (a quote starting
`[!type]`), `table`, `thematicBreak`, `math`, `html`,
`footnoteDefinition`, `definition` or `other`. `listItems` are every list
item, nested ones too, in order: `parent` is the `line` of the item it is
under, or, for a top-level item, minus the line of its list's first item
(as in Obsidian); `task` is the character between a task's brackets
(`" "`, `"x"`, `"/"` …), absent when the item is no task. A `\[[` or
`\#` escaped with a backslash is no link or tag.

`vault.setFrontmatter` removes the keys in `remove`, then sets each
key of `set` to its value: an entry that exists keeps its place, new ones
go last (in name order). Only the lines of the entries that change are
written; comments, other entries and their quoting and list style stay
byte for byte. Values are written so that `vault.metadata` reads them back
the same: a string that would read as another type (`"3"`, `"true"`) is
quoted, a list of strings is a YAML list, `null` is an empty value, and
anything else (a map, a list of numbers) is written as JSON, which YAML
reads. Removing the last key removes the `---` block; setting a key on a
note without one adds it. An open note changes in its editor, as one undo
step; any other on disk. It rejects front matter that doesn't parse (it
leaves it alone) and more than 200 keys at once.

`vault.links` reads the links between files from atomd's vault index, in
one of three shapes:

- With neither `from` nor `to`, the whole graph a page at a time: for each
  Markdown file in path order after `cursor` (none: from the start), its
  links grouped by the file they lead to (`edges`, `count` the links;
  images and other files too) or, when they lead nowhere, by the name as
  written (`unresolved`; case aside). A page holds whole files: it ends
  after the file that brings it to `limit` links (default 1000, at most
  5000), or after 20 000 files; `next` is the `cursor` of the next page,
  `null` at the end.
- With `from`, file `from`'s own links, grouped the same way.
- With `to`, the files linking to `to` (wikilink or Markdown link), one
  edge each, in path order, `limit` at a time with `cursor` as above.

Links to URLs are not in it.

`vault.resolve` resolves links as Obsidian does (a path from the
vault's root, from the file, then a name that only one file has), at most
500 at a time. Each is a wikilink's inside, with or without `[[ ]]`:
`Note`, `Folder/Note#Heading`, `Note#^block-id`, `#Heading` (in `from`
itself); an `|alias` is ignored. `path` is vault-relative, `null` when
nothing (or several files) has the name. With a subpath, `subpath` echoes
it and `line` is its heading's or block's 0-based line (`null` when the
note has none such; headings match with case and spacing aside).

Both read the vault index, which follows the disk: the open note's edits
not yet saved are not in it. `ready` is `false` while atomd is still
indexing the vault (the answer may miss what it hasn't reached); either
rejects when there is no index yet. Cost: each graph page is one indexed
step per file and a key range per file's links, no file read; `to` walks
the index of link targets; `resolve` is a few index lookups per link, and
reads a target note only for a link with a subpath, each such note once
per call. Both run off the window's thread.

#### Querying files

`vault.files` answers from atomd's vault index in SQL, off the window's
thread: no file is read. It holds every file of the vault outside hidden
folders, Markdown or not (images, PDFs, tables); a Markdown file's front
matter, `#tags` and opening blocks are kept there with its links, from the
same read of the file, so what `files` finds agrees with `links` and
`resolve`; like them it follows the disk (the open note's unsaved edits
are not in it).

```ts
const { rows, next, total } = await host.call("atomd.vault.files", {
  where: { and: [
    { field: "markdown", value: true },
    { tag: "project" },                       // and project/…, text or front matter
    { folder: "Work" },                       // and its subfolders
    { field: "frontmatter.status", op: "in", value: ["active", "blocked"] },
    { field: "frontmatter.due", op: "lt", value: "2025-01-01" },
  ] },
  select: ["basename", "tags", "frontmatter.status", "frontmatter.due",
           { count: "tasks", as: "total" },
           { count: "tasks", as: "done", where: { field: "completed", value: true } }],
  sort: [{ field: "frontmatter.due" }, "basename"],
  limit: 50,
  total: true,
});
// The next page: the same query with `cursor: next`, until `next` is null.
```

- A condition is `{tag}`, `{folder}`, `{field, op, value}`, or `and`,
  `or` (a list) and `not` (one). At most 256 conditions, 16 levels deep.
- `field`: `path`; `name` (the file name with its extension, `Plan.md`,
  case aside); `basename` (without it, `Plan`); `ext` (the extension,
  lowercase, without the dot, `""` for none); `folder` (the file's own
  folder, `""` at the root); `markdown` (`true` for `.md` and `.markdown`,
  any case); `size` (bytes); `mtime` (ms since 1970); `created` (when the
  file was made, ms since 1970: a Markdown file's front matter's `created`,
  `created_at`, `date created`, `creation date` or `date`, the first
  holding a date, as local time; else its file's birth time, which a sync
  or a clone resets; else its `mtime`); `tag`; or `frontmatter.<key>`
  (case aside for ASCII letters).
- `op` (default `eq`): `eq`, `ne`, `in` (a list, at most 1000),
  `contains` (part of a string; for a number, equal), `exists`
  (`value: false` for "has none"), `lt`, `lte`, `gt`, `gte`,
  `startsWith`. A list property matches when one of its items does.
  A number compares with numbers, `true`/`false` with booleans, `null`
  with an empty value; a date (`2024-05-01`, `2024-05-01T09:30`) with
  `lt`…`gte` compares as a time with the dates and times, anything else as
  text. A tag (`{tag: "a"}`) counts the tags under it (`a/b`), with case
  and `#` aside.
- `select` (default: all of `path`, `name`, `basename`, `ext`, `folder`,
  `size`, `mtime`, `created`, `markdown`, which cost nothing more): those
  you name, and `tags` (the file's, folded, once each), `frontmatter` (all
  of it), `frontmatter.<key>` (only those), `preview` and counts. `path` is
  always there. Values come back as typed (numbers, booleans, lists, dates
  as written). Other files than Markdown have no tags, front matter,
  preview or tasks.
  - `preview`: a Markdown file's opening blocks, kept in the index so a
    list of notes, a search result or a link's hover shows them without
    reading each file. A list of `{kind, text}`, at most 6 blocks and 400
    characters: `heading` (with `level`), `paragraph`, `item` and `task`
    (with `depth`, the items it sits in; a task with its `status`
    character), `quote`, `code`. Text without Markdown (links as their
    words, no images); no front matter, tables, HTML or footnotes. Which
    to show is the reader's: a list drops the heading that repeats the
    title.
  - A count, `{count: "tasks", as, where?}`: how many of the file's tasks
    match `where` (a tasks query's condition; without it, all), as the
    row's `counts[as]`. At most 8 per query. `{count: "tasks", as: "done",
    where: {field: "completed", value: true}}` beside `{count: "tasks",
    as: "total"}` is a progress bar; a `due` before today, the overdue.
- `sort`: a field, `{field, desc}`, or a list of them; by a property its
  first value, files without it last; `path` decides the rest.
- `limit` defaults to 100 and is at most 1000. `next` is the `cursor` of
  the next page, `null` after the last: pages go on where the last ended,
  so none is skipped or repeated, and a whole vault can be walked. A
  `cursor` given with another `sort` rejects with `ERR_CURSOR`. `total:
  true` also counts all that match (one more pass; paging doesn't need
  it).
- `ready: false`: the first index is not complete; the answer is what is
  indexed so far. A mistake in the query rejects with what is wrong.
- Front matter that doesn't parse is left out (the file has no
  properties) until it is fixed.

Cost: the filters run on the index's tag, property and path indexes; a
typical query (tag, folder and a field) over 10k files is a few
milliseconds. A page starts where the cursor points: sorted by `path`,
`mtime`, `created` or `basename` without a filter, each page is read
straight in the index's order, however deep.

`atomd.vault.changed` follows the index (below, Vault changes): when it
comes, `vault.files` already answers with the change.

#### Querying tasks

`vault.tasks` finds the task list items in the vault's saved Markdown
files. Tasks may have any single character inside the checkbox. Ordered
lists and nested tasks are included.

```ts
const { rows, next, ready } = await host.call("atomd.vault.tasks", {
  where: { and: [
    { folder: "Work" },
    { tag: "project" },
    { field: "status", value: " " },
    { field: "due", op: "lt", value: "2027-01-01" },
  ] },
  sort: [{ field: "due" }, "path", "line"],
  limit: 50,
});
```

Use the same conditions, operators and paging (`cursor`, `total`) as for
files. Each result
always includes `path`. The default projection also includes `line`, `text`,
`status`, `completed`, `due` and `priority`.

- `line` is 0-based. `text` is the item's own first line after the checkbox,
  trimmed, including any tags and field markers. `status` is the checkbox
  character. `completed` is true for `x` or `X`. `checked` is true for
  any character other than a space. `depth` starts at 0. `parent` is the
  nearest enclosing task's line or `null`.
- `due` (📅), `scheduled` (⏳), `start` (🛫), `done` (✅), `created` (➕)
  and `cancelled` (❌) return a `YYYY-MM-DD` string or `null` and compare
  chronologically. Dataview fields `due`, `scheduled`, `start`,
  `completion` and `created` also supply dates when the corresponding
  emoji date is absent.
- `priority` is `highest` (🔺), `high` (⏫), `medium` (🔼), `low` (🔽),
  `lowest` (⏬) or `none`. `recurrence` holds the text after 🔁 up to the next
  field marker, or `null`.
- `{tag}` matches the task's own tags. `{field: "file.tag", value}`
  matches tags anywhere in its file, including its front matter. Both
  include subtags and fold case. Select `tags` or `file.tags` for the
  corresponding arrays (the file's under `file.tags`).
- `name`, `basename` and `folder` are the file's. Filter or sort by
  `fields.<key>` for `[key:: value]` or `(key:: value)`. Inline keys are
  lowercased and their values are strings. Select individual keys or
  `fields` to receive them in a `fields` object.
  `file.frontmatter.<key>` works like a file's properties. Select
  individual properties or `file.frontmatter` to receive them under
  `file.frontmatter`.
- Missing values sort last in either direction. `path` and `line` break
  ties. `total` counts tasks that match across all pages.

`vault.setTask` takes `{path, line, status?, text?, expect?, doneDate?}`.
It changes the checkbox character, the first-line text, or both in one edit.
Pass the `text` from a task query as `expect` to get `ERR_CONFLICT` when
that line no longer holds a task with the same text. The host error
message starts with `ERR_CONFLICT:`. Changes in an open
note use its current editor contents and take one undo step. Changes in a
closed note are written atomically. When the status changes to `x`, the
host appends today's local `✅ YYYY-MM-DD` if there is no completion emoji
date and the task uses emoji fields or `doneDate: true` was passed.
Recurrence rules are indexed as text and are never executed. Declare
`atomd.vault.setTask` by name to make this call.

Events (`host.on(name, listener)`):

News of atomd's state (`editor.changed`, `editor.edited`, `editor.selectionChanged`,
`vault.changed`, `storage.changed`, `settings.changed`, `app.changed`, `workspace.*`
(`changed`, `leafActive`, `dock`, `contextChanged`)) goes to the plugin's background and to each of its
panels shown, each an engine of its own (panels since API 1.37; before,
`settings.changed` and `app.changed` only). A panel reads the state it starts
with, then follows this news. Events addressed to the plugin (a command, a
view's control, a paste, a code block) go to its background only.

| Name | Data | When |
|---|---|---|
| `atomd.editor.changed` | `{path}` | at start and when the editor shows another document, `path: null` when none, if the plugin may call `atomd.editor.read` (API 1.60) |
| `atomd.editor.edited` | `{path}` | the open document's text changed in the editor (typing, undo, a plugin's edit), 500 ms after the changes stop, if the plugin may call `atomd.editor.read` (API 1.60). Not for a document switch. |
| `atomd.editor.header` | `{path}` | a view shows note `path`, or the plugin started with it in view: answer with `atomd.editor.setHeader`, if the plugin may call it (API 1.62; SDK `onNoteHeader`) |
| `atomd.view.event` | `{view, id, action: "press" \| "submit" \| "change", value}` | the user used a control of its view; pressing one of its status bar items sends `{view: "status", id, action: "press", value: null}`, `id` the item's (`"status"` for the item without one) |
| `atomd.command` | `{id, context: {path, paths?, fileCount?, selection?, menu?, leaf?, folder?, block?, key?, editor?}}` | the user ran one of its commands. `path` is the open note (`null` when none) from quick open or a hotkey, the menu's note or folder from a single-row menu; `selection` is the selected text, from the editor's menu when there is one. From a menu (API 1.18), `menu` is `editor`, `file`, `tab` or (API 1.61) `new` (with `folder`, `path: null`), `block` (with `block`) or `header`, and a tab's menu gives its `leaf` (`path` only for a note's tab). A `files` menu (API 1.26) sets `menu: "files"`, `path: null`, `paths` to the selected vault paths, and `fileCount` to their count. From a key in the note editor (API 1.24), `key` is the key as the keymap writes it (`mod+shift+m`) and `editor` `{from, to, version}` the selection then. |
| `atomd.editor.paste` | `{seq, kind, path, text, from, to, version}` | a paste (`kind` `paste`) or a drop of text (`drop`) into the open note it took, held until it answers (API 1.24; below, Pastes and saves) |
| `atomd.attachment.added` | `{note, files: [{path, name, mime, size}], source}` | files were pasted (`source` `paste`), dropped (`drop`) or picked (`pick`, the Image and Audio or video commands) into note `note`, saved and linked there; only the files its `contributes.attachments` hears of, if it may call `atomd.vault.read`. Not answered (API 1.67; below, Attachments added) |
| `atomd.editor.willSave` | `{seq, path, version}` | Save (the command, ⌘S) of the open note, if it declared `contributes.willSave`; the note is saved once it answers (API 1.24; below, Pastes and saves) |
| `atomd.sync.request` | `{seq, storage, op, key?, prefix?, data?}` | sync asks one of its storages (API 1.67; below, Sync storages); answer with `atomd.sync.reply` |
| `atomd.link.preview` | `{seq, href, path}` | the link card shows `href` (of note `path`), which its `contributes.linkPreview` matches (API 1.24; below, Link previews) |
| `atomd.menu.select` | `{submenu, id, context}` | the user chose an item it set in its submenu with `atomd.ui.setMenu` (API 1.18); `context` as a menu command's |
| `atomd.settings.changed` | `{key, value}` | the user changed a declarative setting, or a synced setting changed. The background and mounted panels hear it. |
| `atomd.settings.opened` | `{}` | its spec settings page opened (API 1.27) |
| `atomd.settings.closed` | `{}` | its spec settings page closed (API 1.27) |
| `atomd.vault.changed` | `{changes: [{kind, path, from?, folder?}], all, links}` | the vault index wrote a batch that changed files or folders (any kind, outside hidden folders), if the plugin may call `atomd.vault.files` (API 1.60; below, Vault changes). One event per batch, never one per file: `kind` `created`, `modified`, `deleted` or `renamed` (`from` its old path), `folder: true` for a folder's own change; `all: true` with no changes when there were too many: query again; `links: true` when links may lead elsewhere or the first index just completed. The background and mounted panels hear it |
| `atomd.storage.changed` | `{scope: "vault", keys: [string]}` | a sync round changed these keys of its `vault` data (above, Plugin data) (API 1.21) |
| `atomd.plugins.called` | `{id, caller, method, args}` | another plugin called one of its methods (below, Plugins calling plugins); answer with `atomd.plugins.reply` (API 1.22) |
| `atomd.plugins.event` | `{plugin, topic, data}` | a plugin it hears told one of the topics it listens to (API 1.22) |
| `atomd.app.changed` | `{locale, theme: {mode, id}}` | the app's language or look changed (API 1.23); every running plugin hears it, including mounted panels since API 1.31 |
| `atomd.editor.selectionChanged` | `{path, from, to, empty}` | the selection moved in the open note and rested 100 ms, if the plugin may call `atomd.editor.selection` (API 1.23). Positions as `editor.selection`'s |
| `atomd.editor.visibleRangeChanged` | `{path, from, to}` | the open note scrolled or its page changed size, if the plugin may call `atomd.editor.visibleRange` (API 1.70): at most every 100 ms while it moves and once where it stops, only when the range changed. Positions as `editor.visibleRange`'s |
| `atomd.math.render` | `{key, tex, display, path}` | a note shows a formula and the plugin draws formulas (`contributes.math`; below, Formulas), if it may call `atomd.ui.math` |
| `atomd.codeblock.render` | `{key, language, source, path}` | a note shows a code block of a language it draws (below, Code blocks), if it may call `atomd.ui.block` |
| `atomd.embed.render` | `{key, path, subpath, note}` | an editor shows an embed of a file type it draws (API 1.27, below, Embeds) |
| `atomd.export.run` | `{seq, exporter, path}` | the user exports note `path` as one of its file types (API 1.67; below, Exporters); answer with `atomd.export.done` |
| `atomd.export.block` | `{seq, items: [{key, kind, …}], path, format}` | atomd exports note `path` (`format` `pdf`) and it draws some of its blocks (API 1.67; below, Blocks in exports); answer with `atomd.export.block` |
| `atomd.editor.markPress` | `{id, key, path, version, from, to, text, groups}` | the user pressed one of its `editorMarks` that has `press` in note `path` (API 1.69; above, Syntax of a plugin's own). No grant: it hears only the match it described |
| `atomd.block.render` | `{key, block, surface, path, inputs, state, selected?, source?}` | one of its blocks is shown, bound (API 1.64; below, Blocks): `surface` `tableView` (`path` the table, `selected` its selected row) or `note` (`path` the note, `source` the block's body); answer with `atomd.ui.block` |
| `atomd.block.changed` | `{key}` | a table instance `key`'s inputs bind changed, its rows or fields: read them again (API 1.64) |
| `atomd.block.selected` | `{key, selected}` | the row selected in the table showing instance `key` changed, as `vault.rows` gives rows, or `null` (API 1.64) |
| `atomd.block.gone` | `{key}` | instance `key` is no longer shown: its tables aren't the plugin's any more (API 1.64) |
| `atomd.toolbar.open` | `{item, context}` | the user opened its `popover` item (below, Toolbars) |
| `atomd.toolbar.close` | `{item}` | its popover closed (a press outside, the selection went, another opened) |
| `atomd.panel.message` | `{view, leaf, data}` or `{data}` | to the background or a panel, respectively, from `atomd.panel.post` (API 1.11) |
| `atomd.suggest.query` | `{suggest, query, seq, path}` | a query for its declared suggestion provider (API 1.6) |
| `atomd.suggest.select` | `{suggest, query, item, label, path}` | the user picked one of its suggestions (API 1.6) |
| `atomd.workspace.changed` | `{rev, reason, opened, closed}` | the tabs or splits changed, if it may call `atomd.workspace.get` (API 1.15). `reason`: `close`, `open`, `focus`, `layout` (moved, resized, a dock opened or closed) or `update` (a title, a tab shown); `opened`, `closed`: leaf ids. Several changes in one turn come as one. Read `atomd.workspace.get` for the rest |
| `atomd.workspace.leafActive` | `{leaf, previous}` | after `changed`, when another tab took the focus (Obsidian's `active-leaf-change`) |
| `atomd.workspace.dock` | `{placement, open}` | after `changed`, when a dock (`left`, `right`, `bottom`) opened or closed |
| `atomd.workspace.contextChanged` | `{leaves}` | what `atomd.workspace.context` answers changed for these leaf ids: the focus, the current document or the tabs shown moved, a shown tab's `view.setContext` changed, or the selection of a shown note rested, if the plugin may call `atomd.workspace.context` (API 1.32). At most one every 150 ms; ids only, read the context for the rest |
| `atomd.agent.prompt` | `{chat, agent, messageId, content, context, state, history?, cwd}` | the user sent a message to agent `agent` in chat `chat` (vault-relative), also while it works: insert or queue it. `messageId` is the user message atomd wrote (an idempotency key too); `content` its blocks; `context` what the user kept: `{kind: "note" \| "file" \| "selection", path, title, text, truncated, hash, range?, editor?}`, position first: the note is saved before the prompt, so `path` names what is on disk (`text` is the whole file, 64 KB at most, for an agent that cannot read files); a selection has `range: {start: {line, col}, end: {line, col}}` (1-based, columns in characters) in the Markdown source and `text` its Markdown (4 KB at most), without `range` when it could not be found there (then `text` is as shown), and `editor: {from, to, revision}`, the editor's positions; `state` what the agent kept with `setState`, else `null` and `history` (the branch shown, newest 200); `cwd` the vault's absolute path. The plugin is started first if it waits (API 1.33) |
| `atomd.voice.partial` | `{session, text}` | what was said so far in its microphone session, whole, not final yet (API 1.45; below, Voice) |
| `atomd.voice.final` | `{session, segment: {text, startMs?, endMs?}}` | a part of what was said that won't change any more |
| `atomd.voice.ended` | `{session, reason, text, error?}` or `{id, reason, error?}` | its microphone session, its recording or its speech ended: `reason` is `done` (of itself), `stopped`, `cancelled`, `maxMs` or `error` (with `error: {code, message}`); a session's `text` is all that was said; a recording's `audio: {path, size, durationMs}` is where its audio was kept (API 1.48) |
| `atomd.voice.record.status` | `{session, state, elapsedMs, level, pausedBy?}` | how its recording goes, at most 4 times a second while something changes: `state` `starting`, `recording` or `paused`; `level` the loudness, 0–1; `pausedBy` `interruption` or `disk` (API 1.48) |
| `atomd.audio.changed` | `{apps}` | the other apps using audio, or what they do, changed (as `audio.apps` answers; API 1.51). Looked at every 2 s while it runs |
| `atomd.ai.delta` | `{id, text}` | the next piece of its streamed chat `id` (API 1.50) |
| `atomd.ai.done` | `{id, text, model, usage?, error?}` | its streamed chat `id` ended: `text` is the whole reply, or `error: {code, message}` (API 1.50) |
| `atomd.voice.record.recovered` | `{path, size}` | a recording of its, left when atomd ended, was kept at `path` in its folder (API 1.48) |
| `atomd.agent.cancel` | `{chat, tool?}` | the user stopped the agent's work on `chat`, or only its tool call `tool` (API 1.33) |
| `atomd.agent.close` | `{chat}` | no tab shows `chat` any more: release what it holds; updates to it fail until it is sent again (API 1.33) |
| `atomd.agent.hook` | `{id, chat, hook, data}` | atomd's agent waits for this plugin: run a tool (`hook: "tool"`), a `/` command (`"command"`) or a hook it declared. Answer with `atomd.agent.hookReply`. The plugin is started first if it waits (API 1.56) |
| `atomd.agent.hookCancel` | `{id}` | atomd stopped waiting for hook `id` (the run stopped, or it took too long): its answer is not read (API 1.56) |
| `atomd.agent.event` | `{chat, event, data}` | a moment of atomd's agent's work it declared in `agentHooks` (`agent_start`, `turn_end`, `tool_execution_end`…), not answered (API 1.56) |
| `atomd.pins.changed` | `{enabled, pins}` | the pins changed (pinned, unpinned, reordered, Pinned turned on or off), as `atomd.pins.list` answers, if the plugin may call it (API 1.59) |
| `atomd.selectedFiles.changed` | `{source, paths}` | the files the user has selected changed (in the sidebar: a row pressed, ⌘- or ⇧-pressed, cleared), vault-relative and sorted, 1000 at most, if the plugin may call `atomd.workspace.context` (API 1.59). A list of notes follows the folder picked; an AI chat or a batch action takes what is selected |
| `atomd.review.changed` | `{path, pending, accepted, rejected}` | a note's changes waiting for review changed (proposed, accepted, rejected), if it may call `atomd.review.list`; `accepted`, `rejected`: what the user (or a plugin) settled, each `{id, source, reason?, old, new}` (API 1.57) |

`atomd.view.event` from a code block or file embed has `view: "block"`
and its `key`. Events from a custom spec settings page have `view: "settings"`.
