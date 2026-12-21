# Porting an Obsidian plugin to atomd

[Simplified Chinese](zh-CN/porting-obsidian.md)

Obsidian plugins use live `TFile`, `WorkspaceLeaf`, `Editor` and DOM objects.
Atomd plugins run in QuickJS and exchange JSON with the host. Keep vault-relative
paths such as `Projects/Plan.md`, leaf IDs and JSON in plugin state. Declare entry
points in `manifest.json` and permissions in `nsh.json`. See [the plugin spec](plugins.md)
and [the plugin guide](plugin-guide.md).

Every host name here exists from API 2.0; a later addition is followed by
its level in `HOST_API`, and a contribution, event, field or behavior added
later by its own. Subscribe to entries marked “event” with `host.on`. Use the
highest level you rely on for `minApi`.

Obsidian signatures follow [obsidian.d.ts at 3dd534d](https://github.com/obsidianmd/obsidian-api/blob/3dd534d82a0bba0cc383657c95d83fa351646d72/obsidian.d.ts).

## Lifecycle, commands and settings

| Obsidian | Native atomd and API level |
| --- | --- |
| `Plugin.onload()`, `Component.load()` | Register listeners at the TSX entry's top level. The host knows `contributes.commands` and `contributes.views` before activation. Activation is normally on first use. Set `"activation": ["onStartup"]` when listeners must run from launch. |
| `Component.onunload()`, `register()`, `addChild()`, `registerDomEvent()`, `registerEvent()` | There is no equivalent for a shutdown hook or component/DOM ownership. The VM, listeners and plugin UI are cleared when it stops. Save state as it changes and release per-tab state on event `atomd.view.closed`. |
| `Plugin.onUserEnable()` | There is no equivalent. Initialize defaults in `contributes.settings` or lazily on first use. |
| `addCommand({id, name, callback})` | `contributes.commands: [{id, title}]` and event `atomd.commands.invoked`. Dispatch on `id`. |
| `addCommand({checkCallback, editorCheckCallback})`, `removeCommand(id)` | `commands[].when` checks context. Set plugin-owned values with `atomd.commands.setContext`. There is no equivalent for synchronous checks at menu open or removal of a live declaration. Guard again in the handler if state can change. |
| `addCommand({editorCallback})` | Declare `when: "documentOpen"` or use `editorFocused` when actual focus is required. Read the command's `context.path` and call `atomd.editor.getSelection` for text or editor positions. |
| `addCommand({hotkeys, mobileOnly, repeatable})` | Translate each `{modifiers: ["Mod", "Shift"], key: "K"}` into a `contributes.keybindings` entry `{key: "mod+shift+k", command}`; a command may have several, and the user changes them in Settings → Hotkeys. Use `when: "mobile"` for mobile commands and `context: "editor"` for editor keys such as Tab. There is no equivalent for a repeat flag. |
| `addRibbonIcon(icon, title, callback)` | `contributes.ribbon` names a command or a view. The callback becomes an event `atomd.commands.invoked` handler. |
| `addStatusBarItem()` | Post `atomd.statusBar.set` with `{text, tooltip?, icon?}`. Add an `id` for multiple items. Set `text: null` to remove it. Clicks arrive through event `atomd.view.action` with `view: "status"`. |
| `addSettingTab()`, `PluginSettingTab`, `Setting` | Use `contributes.settings` for strings, numbers, booleans, selects and secrets. Use `contributes.settingsView` for a custom spec page or panel. Draw a spec page with `atomd.view.render`, `view: "settings"` and native elements. |
| `loadData()`, `saveData(data)` | Use `atomd.settings.get` and `atomd.settings.set` for options with manifest defaults. Use `atomd.storage.get` and `atomd.storage.set` for arbitrary JSON, e.g. at key `"state"`. Pick device or vault scope as needed. |
| `onExternalSettingsChange()` | Event `atomd.settings.changed` covers UI changes and synced settings. Event `atomd.storage.changed` covers plugin vault data received through sync. The plugin's own settings writes do not emit the settings event. |

For a manifest command `{"id":"inspect","title":"Inspect selection","when":"hasSelection"}`:

```ts
import { call, toast, commands } from "atomd";
commands.onInvoked(async (id, { path }) => {
  if (id !== "inspect" || !path) return;
  const { text } = await call("atomd.editor.getSelection", { path });
  toast.show(text);
});
```

## Vault and FileManager

Every file call takes a visible vault-relative path and works on any file: notes,
attachments and other files alike. Text is UTF-8 `text`; binary content is base64
`data` (or `from`, a file in the plugin's own folder). Convert typed arrays with
NSH's `Buffer` from `buffer`. A document open in the editor is read and written as
the user sees it. Host file I/O rejects hidden paths and symlinks escaping the
vault. Obsidian's `DataWriteOptions` timestamp overrides have no equivalent. The
SDK helpers (`vault.read`, `vault.create`, `vault.write`, `vault.edit`, `vault.process`,
`vault.queryMarkdown`, `vault.eachFile`) wrap these calls.

| Obsidian | Native atomd and API level |
| --- | --- |
| `TAbstractFile`, `TFile`, `TFolder` | Keep a string `path`. Derive basename, extension and parent from it. `atomd.vault.stat` returns file/folder flags, size and timestamps (`created`). Paths change on rename. |
| `vault.adapter`, `vault.configDir` | There is no equivalent for an adapter object or access to hidden configuration by host file calls. Use specific vault operations and `atomd.storage.get` / `atomd.storage.set` for plugin data. |
| `vault.getName()`, `vault.getRoot()` | `host.params.vault` gives the root path. Derive a display name if needed. Omit `where` to query from the root. There is no equivalent for a live root `TFolder`. |
| `vault.getFileByPath()`, `getFolderByPath()`, `getAbstractFileByPath()` | `atomd.vault.stat` with `{path}` returns `null` for a missing entry. Inspect `isFile` and `isFolder`. |
| `vault.create(path, data, options?)` | `atomd.vault.create` with `{path, text: data}` (SDK `vault.create`) creates any file and its parent folders, and rejects an existing path. |
| `vault.createBinary(path, ArrayBuffer, options?)` | `atomd.vault.create` with `{path, data: base64}`, or `from` for a file in the plugin's own folder. |
| `vault.createFolder(path)` | `atomd.vault.createFolder` with `{path}` creates the parent chain too. |
| `vault.read(file)`, `cachedRead(file)` | `atomd.vault.read` (SDK `vault.read`) returns `{path, size, hash, text}` for any UTF-8 file, as the editor shows it when open. There is no equivalent for choosing a cached read. |
| `Vault.readBinary(file)` | `atomd.vault.read` with `{path, encoding: "base64"}` returns `data` (up to 32 MB). |
| `vault.getResourcePath(file)` | There is no equivalent for an app-protocol URL. Give an `image` element the vault path, or read the bytes with `atomd.vault.read` and `encoding: "base64"`. |
| `vault.delete(file, force?)`, `trash(file, system)` | `atomd.vault.delete` (SDK `vault.delete`) sends a file to system trash (deletes where unavailable). Folders work too. Declare the name explicitly. There is no equivalent for choosing the trash policy. |
| `vault.rename(file, newPath)`, `fileManager.renameFile()` | `atomd.vault.rename` (SDK `vault.rename`) with `{from, to}`. Link updates follow atomd's preference. Other files and folders work too. |
| `Vault.modify(file, data, options?)` | `atomd.vault.write` (SDK `vault.write`) with `{path, text: data, ifHash?}` replaces the whole content of an existing file. For a few literal replacements use `atomd.vault.edit` (SDK `vault.edit`) with `{path, edits: [{find, replace}]}`; an open document takes it as one undo step. |
| `Vault.modifyBinary(file, data, options?)` | `atomd.vault.write` with `{path, data: base64}`. |
| `vault.append(file, data, options?)`, `process(file, fn, options?)` | The SDK's `vault.process(path, fn)` reads with `atomd.vault.read`, transforms the text and writes with `atomd.vault.write` and `ifHash`, retrying `ERR_CONFLICT`. Keep the transform free of side effects. |
| `vault.appendBinary(file, data, options?)` | There is no equivalent for an atomic append. For small files with one writer, combine the bytes from `atomd.vault.read` with the new bytes and write them via `atomd.vault.write` with `ifHash`. |
| `vault.copy(file, newPath)` | `atomd.vault.copy` copies individual files. There is no equivalent for a folder copy. Create folders with `atomd.vault.createFolder` and copy enumerated files separately. |
| `vault.getMarkdownFiles()` | `atomd.vault.queryFiles` with `where: {field: "markdown", value: true}` pages the Markdown files (SDK `vault.queryMarkdown`, or `vault.eachFile` to iterate). Narrow with `{folder}`, sort and select fields, and follow `next` as `cursor`. |
| `vault.getFiles()`, `getAllLoadedFiles()`, `getAllFolders()`, `Vault.recurseChildren()` | Page `atomd.vault.queryFiles` (SDK `vault.queryFiles`, `vault.eachFile`) for all files, with `{where: {folder}, limit, cursor}`. Derive populated folders from paths. There is no equivalent for a complete inventory of empty folders or a tree of loaded objects. For a known path use `atomd.vault.stat`. |
| `vault.on('create' / 'modify' / 'delete' / 'rename', …)` | Event `atomd.vault.changed`, heard when the plugin may call `atomd.vault.queryFiles`, batches `{changes: [{kind, path, from?, folder?}], all, links}` for all files and folders after the index has them. A rename has `kind: "renamed"` and `from` when detected; otherwise expect delete/create. For unsaved edits see event `atomd.editor.edited`, heard with `atomd.editor.read`. |
| Inherited `Events.on()`, `off()`, `offref()`, `trigger()` and `tryTrigger()` | Call the disposer returned by `host.on` to remove a subscription. There is no equivalent for triggering arbitrary vault events. For plugin-owned events use local dispatch or declare topics and call `atomd.plugins.emit`. |
| `fileManager.getNewFileParent()`, `createNewNote(options?)` | There is no equivalent for Obsidian's default parent/template rules. Choose path and content with `atomd.vault.create`. Invoke atomd's New note action via `atomd.commands.run` with `id: "atomd:new-note"`. |
| `fileManager.promptForDeletion()`, `trashFile()` | Use `atomd.dialog.confirm` if needed, then `atomd.vault.delete` (folders too). Treat a successful response as deletion and handle cancellation in the confirmation. |
| `fileManager.generateMarkdownLink()`, `getAvailablePathForAttachment()` | There is no equivalent for Obsidian's link preferences or reserving an attachment path. Build a Markdown link or wikilink from the target. `atomd.vault.attach` with `{to: notePath, name, data}` writes a unique attachment and returns `{path, link, markdown}`. |

```ts
import { vault } from "atomd";
await vault.process(path, (text) => text + "\n\nDone.\n");
await vault.edit(path, [{ find: "- [ ] Review", replace: "- [x] Review" }]);
```

## Metadata and links

| Obsidian | Native atomd and API level |
| --- | --- |
| `metadataCache.getFileCache(file)`, `getCache(path)` | `atomd.vault.readMetadata` (SDK `vault.readMetadata`) reads on demand, including unsaved editor text. It provides front matter, headings, links, embeds, block IDs, tags and tasks, with source positions, sections and list items. It returns `null` for a non-Markdown file. |
| `CachedMetadata`, `getAllTags(cache)`, `parseFrontMatterTags()` | Read `tags` (without `#`), `frontmatter` and `inlineTags` from `atomd.vault.readMetadata`. For vault-wide tag counts use `atomd.vault.listTags`. |
| `metadataCache.resolvedLinks`, `unresolvedLinks` | Page `atomd.vault.queryLinks` (SDK `vault.queryLinks`) without `from`/`to` via `{limit, cursor}`. Group `edges` and `unresolved` by `from`. Check `ready` to learn whether the saved index has finished loading. Pass `{from: path}` for one file's outgoing links. |
| `metadataCache.getBacklinksForFile(file)` | `atomd.vault.queryLinks` with `{to: path}` returns the edges leading to the file. |
| `metadataCache.getFirstLinkpathDest(linkpath, sourcePath)` | `atomd.vault.resolveLinks` with `{from: sourcePath, links: [linkpath]}` returns destinations with `{path, subpath?, line?}`. Missing or ambiguous targets can yield a null path. |
| `metadataCache.fileToLinktext()` | There is no equivalent for Obsidian's preferred link spelling. Use the explicit path for a wikilink or compute a Markdown-relative link. |
| `metadataCache.on('changed' / 'deleted' / 'resolve' / 'resolved', …)` | Event `atomd.vault.changed`, heard when the plugin may call `atomd.vault.queryFiles`, arrives once per index batch with the created, modified, deleted and renamed paths, or `all: true`. `links: true` says links may now lead elsewhere or the first index finished (the `resolved` case). There is no equivalent for the per-file resolve callback. |
| `fileManager.processFrontMatter(file, fn, options?)` | Send an explicit `{path, set, remove}` patch with `atomd.vault.setFrontmatter`. It rejects invalid YAML and preserves unchanged entries. There is no equivalent for an atomic arbitrary JS mutation callback. |
| `registerPropertyType(name, type)` | There is no equivalent for global property UI types. Store typed YAML with `atomd.vault.setFrontmatter` and provide the input in your own view. |

```ts
await host.call("atomd.vault.setFrontmatter", {
  path, set: { status: "done", reviewed: true }, remove: ["draft"],
});
```

## Workspace, views and events

| Obsidian | Native atomd and API level |
| --- | --- |
| `workspace.getActiveFile()`, `getActiveViewOfType(MarkdownView)`, `activeEditor` | `atomd.editor.read` (SDK `editor.read`) gives the document open in the editor as `{path, text, hash, selection}`, or `null`. Use event `atomd.commands.invoked` for a command's target. There is no equivalent for a live view instance. |
| `workspace.getLeaf()`, `getLeftLeaf()`, `getRightLeaf()`, `ensureSideLeaf()`, `createLeafBySplit()`, `createLeafInParent()`, `splitActiveLeaf()` | `atomd.view.open` returns your view's leaf ID. Request a dock or split via `placement`. For workspace layout read `atomd.workspace.get` and use `atomd.workspace.apply`, e.g. `addPanel` with `target: {beside, side}`. |
| `getLeafById()`, `getGroupLeaves()`, `getMostRecentLeaf()`, `getLeavesOfType()`, `iterateRootLeaves()`, `iterateAllLeaves()` | `atomd.view.list` lists your plugin's tabs. `atomd.workspace.get` gives all leaves, focus and layout for filtering or traversal. There is no equivalent for an MRU leaf lookup. |
| `setActiveLeaf()`, `revealLeaf()`, `detachLeavesOfType()`, `WorkspaceLeaf.detach()`, `setPinned()`, `togglePinned()`, `setGroup()`, `setGroupMember()` | Apply `selectPanel`, `closePanel`, `setPinned` or `movePanel` via `atomd.workspace.apply` with the revision from `atomd.workspace.get`. `atomd.view.close` closes your own normal view tabs. There is no equivalent for linked leaf groups. |
| `workspace.getLayout()`, `changeLayout()`, `requestSaveLayout` | `atomd.workspace.get` returns the layout. `atomd.workspace.apply` supports `setLayout` with atomd's layout schema. The host saves workspace state. |
| `workspace.duplicateLeaf()`, `moveLeafToPopout()`, `openPopoutLeaf()` | There is no equivalent for cloning arbitrary tabs or pop-outs. For a non-singleton plugin view, open another instance with `atomd.view.open` and pass its JSON state. |
| `registerView()`, `ItemView`, `WorkspaceLeaf.open(view)` | Declare `contributes.views`. Respond to event `atomd.view.opened` with `atomd.view.render` (addressed by `leaf`) and handle controls via event `atomd.view.action` (with its `leaf`). Custom TSX uses `kind: "app"`, drawn on macOS, Windows and iOS. |
| `ItemView.addAction()`, `View.getDisplayText()`, `getIcon()` | Put icon buttons in a spec view's `actions`. Name its tab with `atomd.view.setTitle`. |
| `WorkspaceLeaf.getViewState()`, `setViewState()`, `getEphemeralState()`, `setEphemeralState()`, `loadIfDeferred()` | Persist your own view's JSON with `atomd.view.setState` and recover it from event `atomd.view.opened`. Keep ephemeral values in memory by leaf ID. There is no equivalent for reading other plugins' state or forcing their instances to load. |
| `registerExtensions(extensions, viewType)` | Set `contributes.views[].extensions`. Each file gets a spec tab with `state.path`. Read and write the file with `atomd.vault.read` and `atomd.vault.write`. |
| `workspace.openLinkText(linktext, sourcePath, newLeaf?, openViewState?)`, `WorkspaceLeaf.openFile()` | Resolve `{from, links: [linktext]}` via `atomd.vault.resolveLinks`. Open the resolved note with `atomd.workspace.openFile` using `line` when present. There is no equivalent for the per-call leaf and open-state arguments on the note opener. `contributes.openPolicy` controls ordinary note clicks. |
| `workspace.onLayoutReady()`, `layoutReady` | There is no equivalent for a layout-ready flag or callback. Register listeners during activation and draw plugin tabs on event `atomd.view.opened`. |
| `workspace.on('file-open' / 'editor-change' / 'quick-preview', …)` | Event `atomd.editor.fileChanged` `{path}` (or `{path: null}`) covers switches of the document in the editor, and event `atomd.editor.edited` `{path}` debounced edits (SDK `editor.onFileChanged`, `editor.onEdited`). Declare `atomd.editor.read`. There is no equivalent for Obsidian's quick-preview event. |
| `workspace.on('active-leaf-change' / 'layout-change' / 'resize', …)` | Event `atomd.workspace.focusChanged` and event `atomd.workspace.changed` report focus and layout changes, gated by `atomd.workspace.get`. There is no equivalent for a generic window-resize event. Let native layout size your view. |
| `workspace.on('css-change', …)` | Event `atomd.app.changed` and `host.params.theme` report theme changes. There is no equivalent for observing host CSS. Use theme tokens. |
| `workspace.on('window-open' / 'window-close' / 'quit', …)`, `WorkspaceLeaf.on('group-change' / 'pinned-change', …)` | There is no equivalent for native window/quit hooks or linked-group events. For tab changes use event `atomd.workspace.changed` and diff snapshots from `atomd.workspace.get`. Persist during use. |
| `workspace.on('editor-paste' / 'editor-drop', …)` | `contributes.editorPaste` and `atomd.editor.willPaste` handle text paste/drop with a sequence and versioned positions. Declare the host name explicitly. There is no equivalent for DOM clipboard/drop events. Files follow atomd's normal paste behavior. |
| `workspace.on('file-menu' / 'files-menu' / 'editor-menu' / 'url-menu' / 'property-menu', …)` | See the menu mappings below for the contributions and event levels. |

```ts
const { links: [link] } = await host.call<{ links: { path: string | null; line?: number | null }[] }>(
  "atomd.vault.resolveLinks", { from: path, links: ["Plan#Next"] },
);
if (link.path?.endsWith(".md")) {
  await host.call("atomd.workspace.openFile", { path: link.path, line: link.line ?? undefined });
}
```

## Editor

Obsidian's `{line, ch}` positions address the Markdown buffer. Atomd editor
positions count UTF-16 in the rich-text document and include structural
boundaries and inline atoms. Metadata offsets count UTF-16 in serialized
Markdown. Use positions from the operation's own coordinate system.

| Obsidian | Native atomd and API level |
| --- | --- |
| `Editor.getDoc()`, `refresh()` | There is no equivalent for an editor instance or forced editor repaint. Work with the note path and render your own view when data changes. |
| `getValue()`, `getLine()`, `lineCount()`, `lastLine()` | `atomd.vault.read` returns `text` by path, including unsaved open text. `atomd.editor.read` reads the document open in the editor. Split on newlines for source lines. |
| `setValue()`, `setLine()`, `processLines()` | The SDK's `vault.process` uses `atomd.vault.read` and `atomd.vault.write` with `ifHash`. Transform source lines in JS. For unique literal replacements use `atomd.vault.edit`, one undo step in an open note. |
| `getSelection()`, `somethingSelected()`, `getCursor()`, `listSelections()` | `atomd.editor.getSelection` gives one range with `from`, `to`, `empty`, `text` and `markdown`. It also gives the `version`. There is no equivalent for multiple cursors or head/anchor direction. |
| `getRange()`, `wordAt()`, `posToOffset()`, `offsetToPos()` | There is no equivalent for arbitrary Obsidian position conversion. For source ranges use string operations on `atomd.vault.read`. For positions in a rich-text block use `atomd.editor.readTextBlocks` and `block.from + index`. |
| `replaceSelection(text, origin?)`, `replaceRange(text, from, to?, origin?)` | `atomd.editor.replaceSelection` or `atomd.editor.replaceRange`. Multiline text is pasted as Markdown blocks. There is no equivalent for the origin argument. |
| `setCursor()`, `setSelection()`, `setSelections()` | `atomd.editor.setSelection` with `{path, from, to?}`. Omit `to` for a caret. There is no equivalent for multiple ranges. |
| `focus()`, `blur()`, `hasFocus()`, `getScrollInfo()`, `scrollTo()`, `scrollIntoView()` | `atomd.editor.setSelection` can focus and scroll to a position. `editorFocused` can gate a command. There is no equivalent for blur, pixel scroll state or coordinate scrolling. |
| `undo()`, `redo()`, `exec(EditorCommandName)` | `atomd.editor.runCommand` invokes supported editor commands such as `undo` and `redo`. Translate unsupported motions and edits with `atomd.editor.setSelection` and `atomd.editor.edit`. |
| `transaction(tx, origin?)` | `atomd.editor.edit` takes versioned rich-text changes and optional post-edit selection, in one undo step. Get the version from `atomd.editor.getSelection` (its `version` field) or `context.editor` for an editor key. |
| `registerEditorSuggest()`, `EditorSuggest.onTrigger()`, `getSuggestions()`, `renderSuggestion()`, `selectSuggestion()` | Declare `contributes.suggest` with a trigger. Reply to event `atomd.suggest.query` via `atomd.suggest.query` with `seq` and `label`/`detail`/`icon`/`insert` fields. An action can use event `atomd.suggest.selected`. There is no equivalent for DOM rows or arbitrary synchronous triggers. |
| `registerMarkdownCodeBlockProcessor(language, handler, sortOrder?)` | Declare `contributes.codeBlocks: [{language}]` and draw it with `block(language, (b) => …)` from `"atomd"`, returning atomd's elements (underneath, `atomd.ui.block` with a `spec` on event `atomd.codeBlock.render`). |
| `registerMarkdownPostProcessor()`, `MarkdownPostProcessorContext.addChild()`, `MarkdownRenderChild` | There is no equivalent for mutating rendered note DOM. Own a fenced renderer or embed renderer (`contributes.embeds`). Use `atomd.ui.block` or show generated Markdown in your own view. |
| `registerEditorExtension()`, CodeMirror 6 decorations, state fields, keymaps, widgets and transaction filters | `atomd.editor.readTextBlocks` and `atomd.editor.decorate` implement paint-only range/line marks. `contributes.editorMarks` applies regex marks in the host. Use `keybindings` with `context: "editor"` for keys or `contributes.suggest` for completions. There is no equivalent for arbitrary editor state, inline widgets or synchronous transaction filters. |

```tsx
import { Text, block } from "atomd";

block("summary", (b) => <Text>{b.source.trim()}</Text>);
```

## UI, menus and utilities

| Obsidian | Native atomd and API level |
| --- | --- |
| `new Notice(message, duration?)`, `Notice.setMessage()`, `hide()` | Post `atomd.toast.show` with `{message: "Saved"}`. There is no equivalent for document fragments, custom duration or toast mutation/dismissal. Use `atomd.statusBar.set` for a persistent updateable line. |
| `Modal`, `onOpen()`, `onClose()`, `open()`, `close()` | Use `atomd.dialog.prompt`, `atomd.dialog.confirm`, or `atomd.dialog.show` with native elements. Close the latter via `atomd.dialog.close`. Await dialogs with `{timeout: 0}`. |
| `SuggestModal`, `FuzzySuggestModal` | `atomd.dialog.pick` filters supplied `{id, label, detail?, icon?}` items and returns ID or `null`. There is no equivalent for custom scoring, DOM rows or replacing the list as the user types. Use your own view for those interactions. |
| `Menu`, `MenuItem`, `showAtMouseEvent()`, `showAtPosition()` | `Menu` and `MenuItem` from `"atomd"`, over `atomd.menu.show`: `addItem` with `setTitle`, `setIcon`, `setChecked`, `setDisabled`, `setWarning`, `vault.setSection`, `onClick`; `addSeparator`, `showAtMouseEvent(e)` (a panel's press, `e.pagePosition`), `showAtPosition({x, y})`, `hide`, `onHide`. atomd draws it (a sheet on a phone). No submenus. |
| `file-menu`, `files-menu`, `editor-menu`, `url-menu`, `property-menu` | Declare `contributes.menus.file` and `.editor`, `.tab` or multi-selection `.files`. Filter with `when`. Populate declared submenus ahead via `atomd.menu.setItems` and handle event `atomd.menu.selected`. There is no equivalent for link/property context menus or synchronous mutation at menu open. |
| `containerEl.createEl()`, `contentEl`, DOM listeners, HTML/CSS | There is no host DOM. Sort the UI by where it goes: a page of the plugin's own (a view with its own navigation) becomes a TSX panel (`kind: "app"`) drawn with `nsh` and `"atomd/panel"`; what goes in atomd's UI (a sidebar list, settings, cards, a code block) becomes atomd's elements from `"atomd"`, returned by `view.render()`, `settings.render()`, `margin()` or `block()`. Don't look for an element per DOM control. |
| `registerHoverLinkSource()` and custom link previews | Declare `contributes.linkPreview` and answer with `atomd.link.preview` and a spec body. There is no equivalent for DOM popover sources or replacing built-in note previews. |
| `requestUrl()`, `request()` | Use NSH `fetch` with the destination allowed by `network`. Read the response via `json()`, `text()` or `arrayBuffer()`. NSH runtime. |
| `registerInterval(window.setInterval(…))` | Use NSH `setInterval`/`clearInterval`. Timers belong to the VM. Use startup activation if the timer must start at launch. |
| `moment` | There is no equivalent for a bundled Moment instance. Use `Date` or bundle a QuickJS-compatible library. |
| `Platform` | `Platform` from `"atomd"`: `isDesktop`, `isMobile`, `isMacOS`, `isWin`, `isLinux`, `isIosApp`, `isAndroidApp`, `isPhone`, `isTablet` and `name`. Manifest `platforms` and command `when` keys `platform`/`mobile` decide where it runs and what shows. No Electron, Capacitor or Safari flags. |
| `registerObsidianProtocolHandler(action, handler)` | Declare `contributes.uri` and listen for event `atomd.app.uriOpened`. External links use `atomd://plugin/<id>/<action>`. For outbound web links use `atomd.app.openUrl`. |
| `registerBasesView()`, `registerCliHandler()` | There is no equivalent for a Bases renderer or extending the CLI. Use a plugin view with a `table` element or expose a manifest command. |

## Porting checklist

1. Put commands, views, settings and activation rules in the manifest.
2. Translate live objects into paths, leaf IDs and JSON. Decide whether you need
   unsaved editor text or the saved index. Use hashes for read-modify-write.
3. Declare the permissions and `minApi`, and design missing interactions with
   native views or commands.
4. Run `atomd plugin check`, `nsh check`, `nsh test` and `atomd plugin build`.
   Drive host events in tests with the template's `fakeAtomd`.

## Worked example: Reading Time

The [Reading Time port](porting-examples/reading-time/README.md) rewrites
[avr's MIT-licensed plugin](https://github.com/avr/obsidian-reading-time/tree/d56739f0f2a60c13432b2b219f33d19d91b60f2e).

In atomd, a settings contribution grants settings access. Standalone `nsh test`
enforces `nsh.json` without atomd's contribution grants. List `atomd.settings.get`
explicitly there if the test opens a plugin that calls it.

| Obsidian | Native atomd and API level |
| --- | --- |
| `onload()` subscribes to `file-open`, `layout-change` and debounced `editor-change` | Start on `onStartup`, handle event `atomd.editor.fileChanged` and event `atomd.editor.edited`, and read current Markdown via `atomd.editor.read`. The host debounces edits. |
| `addStatusBarItem()` and `setText()` | Post `atomd.statusBar.set` with the whole note's reading time. |
| `PluginSettingTab`, `loadData()`, `saveData()` | Declare reading speed, format and suffix in `contributes.settings`. Read via `atomd.settings.get`, and refresh on event `atomd.settings.changed`. |
| `editorCallback` opens a `Modal` with `Editor.getSelection()` | Gate the command with `documentOpen`, get selected text with `atomd.editor.getSelection`, and show a `text` element in `atomd.dialog.show`. An empty selection has a zero estimate. |
