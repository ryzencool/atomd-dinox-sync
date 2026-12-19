# Versions

Set `minApi` to the highest API level your plugin relies on. The levels
below cover host calls, events, manifest features and runtime behavior.
`atomd plugin check` can infer the minimum from the host API names it sees.
Use `minAtomdVersion` when you also need to require a specific atomd app release.

| API level | Added |
|---|---|
| API 1.0 | reading and editing the open note (now API 1.60's); `ui.render`, `ui.notify`; events `view.event`, `command`; `contributes.sidebar`, `commands` |
| API 1.1 | notes' files, structure and backlinks (now API 1.60's); `vault.rename`, `editor.insert`, `workspace.open`, `settings.get`, `settings.set`, `ui.prompt`, `ui.confirm`, `ui.pick`, `ui.status`; event `settings.changed`; `contributes.menus`, `settings`, command `hotkey` (now `keybindings`) |
| API 1.2 | `vault.delete`, `editor.replaceSelection`, `ui.block`; events `vault.changed`, `codeblock.render`; `contributes.codeBlocks`; `view: "block"` view events |
| API 1.3 | `contributes.settings[].scope` (`device`, `synced`); `contributes.toolbarItems`, `toolbarLayouts`; `ui.toolbar`, `editor.selection`, `editor.exec`, `editor.replaceRange` |
| API 1.4 | `contributes.ribbon` |
| API 1.5 | `contributes.views`; `workspace.openView`, `workspace.closeView`, `workspace.leaves`, `view.setState`, `view.setTitle`, `ui.render {leaf}`; events `view.open`, `view.close`; `view.event.leaf`; ribbon `view` naming a view |
| API 1.6 | `contributes.suggest`; `suggest.items`; events `suggest.query`, `suggest.select`; `editor.setSelection` |
| API 1.7 | the link graph and link resolving; a note's `embeds`, `blocks`, links' `subpath` and `line` (now API 1.60's) |
| API 1.8 | elements `markdown`, `image`, `table`, `toggle`, `checkbox`, `select`, `progress`; element `key`; `view.event` `change` |
| API 1.9 | command `when`; `context.set`; `vault.stat`; files other than notes and attachments (now API 1.60's) |
| API 1.10 | manifest `activation`: plugins start when first used, `onStartup` with atomd |
| API 1.11 | panels: view and sidebar `kind: "app"`, `entry`; `panel.post`; event `panel.message` |
| API 1.12 | `contributes.iconPacks`; icon names (Icon packs); plugins of panels alone run no background (Panels only) |
| API 1.13 | views' `placement` `left`, `right`, `bottom` (docks); `workspace.openView` `placement` |
| API 1.14 | views' `lifecycle`: `panel`, a fixed panel in its dock |
| API 1.15 | `workspace.get`, `workspace.apply`, `workspace.decorate`; `contributes.openPolicy`; events `workspace.changed`, `workspace.leafActive`, `workspace.dock` |
| API 1.16 | `editor.textblocks`, `editor.decorate`; `editor.selection`'s `version`; `contributes.editorMarks` |
| API 1.17 | a note's structure's `position`s, links' `original`, `frontmatterPosition`, `inlineTags`, `sections`, `listItems`; changing front matter, counting tags (now API 1.60's) |
| API 1.18 | `ui.modal`, `ui.closeModal`; menu entries as objects (`icon`, `group`, `submenu`), `contributes.submenus`, the `tab` menu, `ui.setMenu`, event `menu.select`, context key `leafView`, menu commands' `menu` and `leaf` |
| API 1.19 | views' `extensions`; event `view.renamed`; `vault.rename` of any file; `workspace.get`'s `path` for every file's tab, the `table` view type |
| API 1.20 | queries of the vault index and its changes (now API 1.60's) |
| API 1.21 | `storage.get`, `storage.set`, `storage.delete`, `storage.list`, `storage.batch`, `storage.usage`; event `storage.changed` |
| API 1.22 | `plugins.call`, `plugins.reply`, `plugins.emit`, `plugins.list`; events `plugins.called`, `plugins.event`; exact call and listen capabilities, manifest `contributes.api` and `contributes.events`; activation `onCall` |
| API 1.23 | `app.openUrl`, `vault.createFolder`, `vault.copy`, `ui.decorateFiles`; `vault.delete` of folders, `ui.status`'s `id`; params `locale`, `theme`; events `app.changed`, `editor.selectionChanged` |
| API 1.24 | `editor.transaction`, `editor.paste`, `editor.willSave`; command `editorKey` (now `keybindings` with `context: "editor"`), `contributes.editorPaste`, `contributes.willSave`, `contributes.linkPreview`, `link.preview`; context keys `editorFocused`, `blockType`, `inList`, `listDepth`, `inCode`, `inTable`, `lineEmpty`, `atLineStart`, `atLineEnd`; `context.key`, `context.editor` of `atomd.command` |
| API 1.25 | event `atomd.uri.opened`; manifest `contributes.uri`; activation `onUri`; external atomd links |
| API 1.26 | reads return `hash`, writes take `ifHash`; `vault.rename` of folders; `menus.files`, `fileCount`, `context.paths` and `context.fileCount` of `atomd.command` |
| API 1.27 | `contributes.embeds`, `contributes.settingsView`; `ui.block` for embeds, `ui.render` with `view: "settings"`; events `embed.render`, `settings.opened`, `settings.closed` and settings view events |
| API 1.28 | task queries and changing a task (now API 1.60's) |
| API 1.29 | `commands.list`, `commands.run` |
| API 1.30 | `minApi` and `host.params.apiVersion`; themes: `atomdTheme` contract versions; `var()` names atomd's tokens and `x-` ones; a value only `dark` sets leaves the light one; tokens `popover-edge`, `card-edge`, `popover-shadow`, `grid-*`, `tag-*`, `radius-ui`, `text-ui`, `text-doc`; `font-sans` and `font-mono` reach all of atomd's text; panels drawn with the app's very tokens |
| API 1.31 | Inline and catalog-backed manifest localization, live locale updates, and `host.params.i18n` |
| API 1.32 | views' `role`; `workspace.context`, `view.setContext`, `workspace.moveLeaf`; `workspace.get`'s `lastDocument`, `visible` and leaves' `role`; `openView` opens where the user last put the view; event `workspace.contextChanged` |
| API 1.33 | `contributes.agents`; `agent.update`, `agent.ask`, `agent.setState`, `agent.register`, `agent.unregister`; events `agent.prompt`, `agent.cancel`, `agent.close` |
| API 1.34 | views' `role: "home"`: the home page, opened in a pinned tab from the ribbon's top button |
| API 1.35 | views' `role: "modal"`; `ui.modal`'s `view`, `data`, `size`, `height` and shares of the window; `ui.closeModal`'s `value` |
| API 1.36 | full-text search (now API 1.60's `vault.search`) |
| API 1.37 | panels shown on iOS (a `role: "home"` view as the phone's home); `Platform` in `atomd.ts`; mounted panels hear all news of atomd's state (vault, editor, selection, storage, workspace, context), not only settings and app |
| API 1.39 | `view.setHeader` (Panels, The tab's bar); `view.event.leaf`; `plugin check` warns of colors and fonts that don't follow the theme |
| API 1.38 | `ui.menu`; downloading and unpacking into its own folder (now API 1.60's), `db.exec`, `db.query`, `db.batch` (Large data); `fetch` reaches the hosts of a plugin's `network` capability |
| API 1.40 | `editor.setMargin`, `contributes.margins` (Margins) |
| API 1.41 | views' `drops` (Drops); `view.event` `drop` |
| API 1.42 | `canvas.read`, `canvas.apply`; the `canvas` menu with `canvasTarget`, `canvasNodeType` |
| API 1.43 | `ui.fileMenu`: atomd's menus of files and folders, from a panel's right click |
| API 1.44 | picking files into its own folder; writing files from it with `from` (now API 1.60's) |
| API 1.45 | `voice.models`, `voice.transcribe`, `voice.speak`, `voice.stop`, `voice.listen.start`, `voice.listen.stop`, `voice.listen.cancel`; events `voice.partial`, `voice.final`, `voice.ended`; settings of `type: "model"` with `caps` (Voice) |
| API 1.46 | `contributes.keybindings` (Keys; `docs/keymap.md`): one keymap of atomd's, the plugins' and the user's keys, set in Settings → Hotkeys. Replaces `commands[].hotkey` and `commands[].editorKey`, which are no longer read |
| API 1.47 | themes style the note's elements (`styles`; Themes, The note's elements); a theme file may be CSS (`path` ending `.css`) |
| API 1.48 | `voice.record.sources`, `voice.record.start`, `voice.record.pause`, `voice.record.resume`, `voice.record.stop`, `voice.record.cancel`; events `voice.record.status`, `voice.record.recovered` (Voice; docs/voice.md, Recording) |
| API 1.49 | `workspace.popOut`: a tab in a window of its own, kept on top when the user allows it (docs/workspace.md, Keep on top) |
| API 1.50 | `ai.models`, `ai.chat`, `ai.cancel`; events `ai.delta`, `ai.done`: chats with the user's AI models, the keys kept in atomd (docs/ai.md, Chat) |
| API 1.51 | `audio.apps`; event `audio.changed`: which other apps use the microphone or play sound (docs/voice.md, Apps using audio) |
| API 1.52 | UI specs (docs/ui-specs.md): views, code blocks, embeds, margin cards, link previews, popovers and modals take `spec` (json-render's format) in place of element lists (`body`), which are gone; view events add `params` and `state`; modal answers add `state` |
| API 1.53 | ` ```ui ` blocks and `.ui.json` files (docs/ui-specs.md); a spec's `open` and `command` actions; a command may be `harmless` (a spec from a file runs it without asking) |
| API 1.54 | UI spec components (`contributes.uiComponents`, used as `<plugin>/<Name>`) and actions (a `contributes.api` method with `"ui": true`, run as `<plugin>/<method>`; with `"harmless": true` also from `watch` and any element's `on.show`, what it loads not written to files) (docs/ui-specs.md, Plugins adding to the catalog) |
| API 1.55 | `ui.check` and `ui.catalog`: an AI a plugin drives is told the UI spec catalog and checks what it wrote (docs/ui-specs.md, AI) |
| API 1.56 | `contributes.agentTools`, `agentHooks`, `agentCommands`, `agentProviders`; `agent.hookReply`, `agent.toolUpdate`, `agent.send`, `agent.tools`, `agent.setActiveTools`, `agent.appendEntry`, `agent.entries`, `agent.models`, `agent.setModel`; events `agent.hook`, `agent.hookCancel`, `agent.event`: plugins extend atomd's own agent as pi's extensions do (Extending atomd's agent) |
| API 1.57 | `review.propose`, `review.list`, `review.settle`; event `review.changed`: changes waiting for the user's review, an agent's and plugins' alike (Changes for review) |
| API 1.58 | `contributes.mentions`; hooks `mention_search`, `mention_resolve`: sources of the chat's `@` (The chat's `@` sources). Context items `folder`, `attachment`, `mention` (docs/chat.md, 11) |
| API 1.59 | `pins.list`, event `pins.changed`; `workspace.context`'s `selectedFiles`, event `selectedFiles.changed` |
| API 1.60 | The data API centered on files (docs/plugin-data-api.md): one entity, the file. `vault.read`, `vault.create`, `vault.write`, `vault.edit` for any file; `vault.files` and `vault.tasks` (paged with `cursor`, `total` when asked; files' `name`, `basename`, `ext`, `markdown`, `created`, `preview` and task counts), `vault.status`, `vault.metadata`, `vault.links`, `vault.resolve`, `vault.tags`, `vault.search`, `vault.setFrontmatter`, `vault.setTask`, `vault.attach`; `editor.read`; `data.download`, `data.unzip`, `data.pick`; `vault.stat`'s `created`; events `editor.changed`, `editor.edited` and one `vault.changed` per index batch, for every file and folder. The `note`, `metadata`, `search`, `attachments` and `files` namespaces and the calls and events they replace are gone, with no aliases |
| API 1.61 | Menu locations `new` (context `folder`), `block` (context `block`, `blockType` of the block) and `header` (buttons in the note header); `menus.tab` also in the note header's "…" menu |
| API 1.62 | Dressing notes: `editor.setHeader` and event `editor.header` (a cover, a background in the note's tab, an icon before the title, buttons above it, asked for as a note comes into view), `ui.setLook` (the window's pictures and page card for the moment), `ui.decorateFiles` marks' `glyph` (an emoji or a picture in place of a file's icon) |
| API 1.63 | `vault.periodic`: the daily (weekly, monthly…) note of a day, made from its template when asked |
| API 1.64 | Blocks (`contributes.blocks`): a plugin's block placed as a table's view or a note's block, its `inputs` bound by atomd's form and matching; events `block.render`, `block.changed`, `block.selected`, `block.gone`; `ui.setBlockState`; the row calls `vault.rows`, `vault.addRow`, `vault.updateRow`, `vault.deleteRow`, `vault.moveRow` on the tables bound; activation `onBlock:<id>`; a block's table view as a panel (`kind: "app"`, `entry`, `host.params.block`, `blockInstance()`); `vault.setSection` |
| API 1.65 | Skills for atomd's agent (`contributes.skills`): a folder of skill folders, each with a `SKILL.md` in the Agent Skills format; the agent uses them while the plugin is on. A plugin of skills alone runs no code. `atomd plugin check` checks each `SKILL.md`'s front matter |
| API 1.66 | Components (`components`): a plugin's code run in atomd's own engine, an NSH extension package built by `atomd plugin build`; a block drawn by a component (`blocks[].component`), in notes and tables' views, its `kind` the fallback; `atomd/components` (`components()`, `BlockProps`) in the SDK |
| API 1.67 | `contributes.attachments`, event `atomd.attachment.added`, activation `onAttachment`, `vault.relink`: plugins hear of the files added to notes and change where links lead (Attachments added); Exports (Exporters, Blocks in exports): `contributes.exporters`, event `export.run`, `export.done` and activation `onExport:<id>`, a note exported as a plugin's file type; event `export.block` and `export.block`, a plugin's code blocks (and formulas) drawn as it gives them, a picture or text, in atomd's PDF; Sync storages (`contributes.storages`): event `sync.request`, `sync.reply`; Settings → Sync offers a plugin's storages beside atomd's own; Pictures and formulas from plugins: a UI spec's `Image` takes a `data:` picture (PNG, JPEG, GIF, WebP, SVG that loads nothing; 2 MB); `contributes.math`, event `math.render` and `ui.math`: a plugin draws the formulas in notes (Formulas); `math(fn)` in `atomd/ui` |
| API 1.68 | `ai.embed` and `ai.models {kind: "embed"}`: vectors from the user's embedding models; `ai.chat` turns of parts, text and images, for models that see |
| API 1.69 | Syntax of a plugin's own (`editorMarks`): `show` hides all of a match but a group while the caret is outside it, `icon` draws a character in place of the hidden text, `style.chip` a tinted box (also in `editor.decorate`), `press` sends `editor.markPress` (activation `onEditorMark:<id>`); a field of `editorMarks` atomd doesn't know is refused |
| API 1.70 | `editor.visibleRange` and event `editor.visibleRangeChanged`: which part of the open note its editor shows, to follow its scroll (a panel beside the note) |
| API 1.71 | views' `for`: a panel only beside the documents it is about (a note's, a table's, a plugin's document view) |
