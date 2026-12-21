# Events

| Name | Data | When |
|---|---|---|
| `atomd.editor.fileChanged` | `{path}` | at start and when the editor shows another document, `path: null` when none, if the plugin may call `atomd.editor.read` |
| `atomd.editor.edited` | `{path}` | the open document's text changed in the editor (typing, undo, a plugin's edit), 500 ms after the changes stop, if the plugin may call `atomd.editor.read`. Not for a document switch. |
| `atomd.editor.header` | `{path}` | a view shows file `path`, or the plugin started with it in view: answer with `atomd.editor.setHeader`, if the plugin may call it (SDK `editor.onHeader`) |
| `atomd.view.action` | `{view, id, action: "press" \| "submit" \| "change", value}` | the user used a control of its view |
| `atomd.statusBar.pressed` | `{id?}` | the user pressed one of its status bar items, `id` the item's (none for the item set without one) |
| `atomd.commands.invoked` | `{id, context: {path, paths?, fileCount?, selection?, menu?, leaf?, folder?, block?, key?, editor?}}` | the user ran one of its commands. `path` is the open note (`null` when none) from quick open or a hotkey, the menu's note or folder from a single-row menu; `selection` is the selected text, from the editor's menu when there is one. From a menu, `menu` is `editor`, `file`, `tab` or `new` (with `folder`, `path: null`), `block` (with `block`) or `header`, and a tab's menu gives its `leaf` (`path` only for a note's tab). A `files` menu sets `menu: "files"`, `path: null`, `paths` to the selected vault paths, and `fileCount` to their count. From a key in the note editor, `key` is the key as the keymap writes it (`mod+shift+m`) and `editor` `{from, to, version}` the selection then. |
| `atomd.editor.willPaste` | `{seq, kind, path, text, from, to, version}` | a paste (`kind` `paste`) or a drop of text (`drop`) into the open note it took, held until it answers (below, Pastes and saves) |
| `atomd.vault.attached` | `{to, files: [{path, name, mime, size}], source}` | files were pasted (`source` `paste`), dropped (`drop`) or picked (`pick`, the Image and Audio or video commands) into file `to`, saved and linked there; only the files its `contributes.attachments` hears of, if it may call `atomd.vault.read`. Not answered (below, Attachments added) |
| `atomd.vault.taskChanged` | `{seq, path, line, from, to, text, markdown, by, plugin?}` | a task's status changed in note `path`: ticked in its editor (`by` `editor`), in atomd's task lists (`atomd`) or by another plugin's `vault.setTask` (`plugin`, with its id), if it declared `contributes.taskChanged` and may call `atomd.vault.queryTasks`. One event a task, not answered; `vault.setTask` with its `seq` joins its undo step (below, Task changes) |
| `atomd.schedules.due` | `{id, at, late, data?}` | one of its schedules is due (`atomd.schedules.set`): `at` the time it was due, `late` when it was missed while atomd was closed (or the computer slept), `data` as set. The plugin is started first if it waits (below, Schedules) |
| `atomd.notifications.pressed` | `{id}` | the user pressed one of its system notifications (`notifications.show`, or a schedule's `notify`, with the schedule's `id`), of its vault's window. The plugin is started first if it waits (below, Notifications) |
| `atomd.editor.willSave` | `{seq, path, version}` | Save (the command, ⌘S) of the open note, if it declared `contributes.willSave`; the note is saved once it answers (below, Pastes and saves) |
| `atomd.sync.request` | `{seq, storage, op, key?, prefix?, data?}` | sync asks one of its storages (below, Sync storages); answer with `atomd.sync.request` |
| `atomd.link.preview` | `{seq, href, path}` | the link card shows `href` (of note `path`), which its `contributes.linkPreview` matches (below, Link previews) |
| `atomd.menu.selected` | `{submenu, id, context}` | the user chose an item it set in its submenu with `atomd.menu.setItems`; `context` as a menu command's |
| `atomd.settings.changed` | `{key, value}` | the user changed a declarative setting, or a synced setting changed. The background and mounted panels hear it. |
| `atomd.settings.opened` | `{}` | its spec settings page opened |
| `atomd.settings.closed` | `{}` | its spec settings page closed |
| `atomd.vault.changed` | `{changes: [{kind, path, from?, folder?}], all, links}` | the vault index wrote a batch that changed files or folders (any kind, outside hidden folders), if the plugin may call `atomd.vault.queryFiles` (below, Vault changes). One event per batch, never one per file: `kind` `created`, `modified`, `deleted` or `renamed` (`from` its old path), `folder: true` for a folder's own change; `all: true` with no changes when there were too many: query again; `links: true` when links may lead elsewhere or the first index just completed. The background and mounted panels hear it |
| `atomd.storage.changed` | `{scope: "vault", keys: [string]}` | a sync round changed these keys of its `vault` data (above, Plugin data) |
| `atomd.plugins.request` | `{seq, caller, method, args}` | another plugin called one of its methods (below, Plugins calling plugins); answer with `atomd.plugins.request` |
| `atomd.plugins.emitted` | `{plugin, topic, data}` | a plugin it hears told one of the topics it listens to |
| `atomd.app.changed` | `{locale, theme: {mode, id}}` | the app's language or look changed; every running plugin hears it, including mounted panels |
| `atomd.editor.selectionChanged` | `{path, from, to, empty}` | the selection moved in the open note and rested 100 ms, if the plugin may call `atomd.editor.getSelection`. Positions as `editor.getSelection`'s |
| `atomd.editor.visibleRangeChanged` | `{path, from, to}` | the open note scrolled or its page changed size, if the plugin may call `atomd.editor.getVisibleRange`: at most every 100 ms while it moves and once where it stops, only when the range changed. Positions as `editor.getVisibleRange`'s |
| `atomd.math.render` | `{key, tex, display, path}` | a note shows a formula and the plugin draws formulas (`contributes.math`; below, Formulas), if it may call `atomd.ui.math` |
| `atomd.codeBlock.render` | `{key, language, source, path}` | a note shows a code block of a language it draws (below, Code blocks), if it may call `atomd.ui.block` |
| `atomd.embed.render` | `{key, path, subpath, in}` | an editor shows an embed of a file type it draws (`path`) in file `in` (below, Embeds) |
| `atomd.export.run` | `{seq, exporter, path}` | the user exports note `path` as one of its file types (below, Exporters); answer with `atomd.export.run` |
| `atomd.export.block` | `{seq, items: [{key, kind, …}], path, format}` | atomd exports note `path` (`format` `pdf`) and it draws some of its blocks (below, Blocks in exports); answer with `atomd.export.block` |
| `atomd.editor.markPressed` | `{id, key, path, version, from, to, text, groups}` | the user pressed one of its `editorMarks` that has `press` in note `path` (above, Syntax of a plugin's own). No grant: it hears only the match it described |
| `atomd.block.render` | `{key, block, surface, path, inputs, state, selected?, source?}` | one of its blocks is shown, bound (below, Blocks): `surface` `tableView` (`path` the table, `selected` its selected row) or `markdown` (`path` the Markdown file, `source` the block's body); answer with `atomd.ui.block` |
| `atomd.block.changed` | `{key}` | a table instance `key`'s inputs bind changed, its rows or fields: read them again |
| `atomd.block.selected` | `{key, selected}` | the row selected in the table showing instance `key` changed, as `vault.queryRows` gives rows, or `null` |
| `atomd.block.hidden` | `{key}` | instance `key` is no longer shown: its tables aren't the plugin's any more |
| `atomd.toolbar.opened` | `{item, context}` | the user opened its `popover` item (below, Toolbars) |
| `atomd.toolbar.closed` | `{item}` | its popover closed (a press outside, the selection went, another opened) |
| `atomd.panel.message` | `{view, leaf, data}` or `{data}` | to the background or a panel, respectively, from `atomd.panel.post` |
| `atomd.suggest.query` | `{suggest, query, seq, path}` | a query for its declared suggestion provider |
| `atomd.suggest.selected` | `{suggest, query, item, label, path}` | the user picked one of its suggestions |
| `atomd.workspace.changed` | `{rev, reason, opened, closed}` | the tabs or splits changed, if it may call `atomd.workspace.get`. `reason`: `close`, `open`, `focus`, `layout` (moved, resized, a dock opened or closed) or `update` (a title, a tab shown); `opened`, `closed`: leaf ids. Several changes in one turn come as one. Read `atomd.workspace.get` for the rest |
| `atomd.workspace.focusChanged` | `{leaf, previous}` | after `changed`, when another tab took the focus (Obsidian's `active-leaf-change`) |
| `atomd.workspace.dockChanged` | `{placement, open}` | after `changed`, when a dock (`left`, `right`, `bottom`) opened or closed |
| `atomd.workspace.contextChanged` | `{leaves}` | what `atomd.workspace.getContext` answers changed for these leaf ids: the focus, the current document or the tabs shown moved, a shown tab's `view.setContext` changed, or the selection of a shown note rested, if the plugin may call `atomd.workspace.getContext`. At most one every 150 ms; ids only, read the context for the rest |
| `atomd.chat.prompt` | `{chat, agent, messageId, content, context, state, history?, cwd}` | the user sent a message to agent `agent` in chat `chat` (vault-relative), also while it works: insert or queue it. `messageId` is the user message atomd wrote (an idempotency key too); `content` its blocks; `context` what the user kept: `{kind: "note" \| "file" \| "selection", path, title, text, truncated, hash, range?, editor?}`, position first: the note is saved before the prompt, so `path` names what is on disk (`text` is the whole file, 64 KB at most, for an agent that cannot read files); a selection has `range: {start: {line, col}, end: {line, col}}` (1-based, columns in characters) in the Markdown source and `text` its Markdown (4 KB at most), without `range` when it could not be found there (then `text` is as shown), and `editor: {from, to, revision}`, the editor's positions; `state` what the agent kept with `setState`, else `null` and `history` (the branch shown, newest 200); `cwd` the vault's absolute path. The plugin is started first if it waits |
| `atomd.voice.partial` | `{session, text}` | what was said so far in its microphone session, whole, not final yet (below, Voice) |
| `atomd.voice.final` | `{session, segment: {text, startMs?, endMs?}}` | a part of what was said that won't change any more |
| `atomd.voice.ended` | `{session, reason, text, error?}` or `{id, reason, error?}` | its microphone session, its recording or its speech ended: `reason` is `done` (of itself), `stopped`, `cancelled`, `maxMs` or `error` (with `error: {code, message}`); a session's `text` is all that was said; a recording's `audio: {path, size, durationMs}` is where its audio was kept |
| `atomd.recording.statusChanged` | `{session, state, elapsedMs, level, pausedBy?}` | how its recording goes, at most 4 times a second while something changes: `state` `starting`, `recording` or `paused`; `level` the loudness, 0–1; `pausedBy` `interruption` or `disk` |
| `atomd.audio.changed` | `{apps}` | the other apps using audio, or what they do, changed (as `audio.listApps` answers). Looked at every 2 s while it runs |
| `atomd.ai.delta` | `{id, text}` | the next piece of its streamed chat `id` |
| `atomd.ai.done` | `{id, text, model, usage?, error?}` | its streamed chat `id` ended: `text` is the whole reply, or `error: {code, message}` |
| `atomd.recording.recovered` | `{path, size}` | a recording of its, left when atomd ended, was kept at `path` in its folder |
| `atomd.chat.cancelled` | `{chat, tool?}` | the user stopped the agent's work on `chat`, or only its tool call `tool` |
| `atomd.chat.closed` | `{chat}` | no tab shows `chat` any more: release what it holds; updates to it fail until it is sent again |
| `atomd.agent.hook` | `{seq, chat, hook, data}` | atomd's agent waits for this plugin: run a tool (`hook: "tool"`), a `/` command (`"command"`) or a hook it declared. Answer with `atomd.agent.hook`. The plugin is started first if it waits |
| `atomd.agent.hookCancelled` | `{seq}` | atomd stopped waiting for hook `seq` (the run stopped, or it took too long): its answer is not read |
| `atomd.agent.progress` | `{chat, event, data}` | a moment of atomd's agent's work it declared in `agentHooks` (`agent_start`, `turn_end`, `tool_execution_end`…), not answered |
| `atomd.pins.changed` | `{enabled, pins}` | the pins changed (pinned, unpinned, reordered, Pinned turned on or off), as `atomd.pins.list` answers, if the plugin may call it |
| `atomd.workspace.selectedFilesChanged` | `{source, paths}` | the files the user has selected changed (in the sidebar: a row pressed, ⌘- or ⇧-pressed, cleared), vault-relative and sorted, 1000 at most, if the plugin may call `atomd.workspace.getContext`. A list of notes follows the folder picked; an AI chat or a batch action takes what is selected |
| `atomd.review.changed` | `{path, pending, accepted, rejected}` | a note's changes waiting for review changed (proposed, accepted, rejected), if it may call `atomd.review.list`; `accepted`, `rejected`: what the user (or a plugin) settled, each `{id, source, reason?, old, new}` |

`atomd.view.action` from a code block or file embed has `view: "block"`
and its `key`. Events from a custom spec settings page have `view: "settings"`.
