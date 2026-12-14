# Porting an Obsidian plugin to atomd

[Simplified Chinese](zh-CN/porting-obsidian.md)

Obsidian plugins use live `TFile`, `WorkspaceLeaf`, `Editor` and DOM objects.
Atomd plugins run in QuickJS and exchange JSON with the host. Keep vault-relative
paths such as `Projects/Plan.md`, leaf IDs and JSON in plugin state. Declare entry
points in `manifest.json` and permissions in `nsh.json`. See [the plugin spec](plugins.md)
and [the plugin guide](plugin-guide.md).

A host name in the tables is followed by its level in `HOST_API`. Separate levels
identify contributions, events, fields and behavior. Subscribe to entries marked
“event” with `host.on`. Use the highest level you rely on for `minApi`. The
file-centric data calls (`vault.read`, `vault.create`, `vault.write`, `vault.edit`,
`vault.files`, `vault.metadata`, `vault.links`, `editor.read` and the rest of the
`vault` index calls) are at 1.60.

Obsidian signatures follow [obsidian.d.ts at 3dd534d](https://github.com/obsidianmd/obsidian-api/blob/3dd534d82a0bba0cc383657c95d83fa351646d72/obsidian.d.ts).

## Lifecycle, commands and settings

| Obsidian | Native atomd and API level |
| --- | --- |
| `Plugin.onload()`, `Component.load()` | Register listeners at the TSX entry's top level. The host knows `contributes.commands` and `contributes.sidebar` (1.0) before activation. Activation (1.10) is normally on first use. Set `"activation": ["onStartup"]` when listeners must run from launch. |
| `Component.onunload()`, `register()`, `addChild()`, `registerDomEvent()`, `registerEvent()` | There is no equivalent for a shutdown hook or component/DOM ownership. The VM, listeners and plugin UI are cleared when it stops. Save state as it changes and release per-tab state on event `atomd.view.close` (1.5). |
| `Plugin.onUserEnable()` | There is no equivalent. Initialize defaults in `contributes.settings` (1.1) or lazily on first use. |
| `addCommand({id, name, callback})` | `contributes.commands: [{id, title}]` and event `atomd.command` (1.0). Dispatch on `id`. |
| `addCommand({checkCallback, editorCheckCallback})`, `removeCommand(id)` | `commands[].when` (1.9) checks context. Set plugin-owned values with `atomd.context.set` (1.9). There is no equivalent for synchronous checks at menu open or removal of a live declaration. Guard again in the handler if state can change. |
| `addCommand({editorCallback})` | Declare `when: "noteOpen"` (1.9) or use `editorFocused` (1.24) when actual focus is required. Read the command's `context.path` and call `atomd.editor.selection` (1.3) for text or editor positions. |
| `addCommand({hotkeys, mobileOnly, repeatable})` | Translate each `{modifiers: ["Mod", "Shift"], key: "K"}` into a `contributes.keybindings` entry `{key: "mod+shift+k", command}` (1.46); a command may have several, and the user changes them in Settings → Hotkeys. Use `when: "mobile"` (1.9) for mobile commands and `context: "editor"` for editor keys such as Tab. There is no equivalent for a repeat flag. |
| `addRibbonIcon(icon, title, callback)` | `contributes.ribbon` (1.4) names a command, sidebar or view (view support from 1.5). The callback becomes an event `atomd.command` (1.0) handler. |
| `addStatusBarItem()` | Post `atomd.ui.status` (1.1) with `{text, tooltip?, icon?}`. Add an `id` for multiple items (1.23). Set `text: null` to remove it. Clicks arrive through event `atomd.view.event` (1.0) with `view: "status"`. |
| `addSettingTab()`, `PluginSettingTab`, `Setting` | Use `contributes.settings` (1.1) for strings, numbers, booleans, selects and secrets. Use `contributes.settingsView` (1.27) for a custom spec page or panel. Draw a spec page with `atomd.ui.render` (1.0), `view: "settings"` (1.27) and native elements. |
| `loadData()`, `saveData(data)` | Use `atomd.settings.get` (1.1) and `atomd.settings.set` (1.1) for options with manifest defaults. Use `atomd.storage.get` (1.21) and `atomd.storage.set` (1.21) for arbitrary JSON, e.g. at key `"state"`. Pick device or vault scope as needed. |
| `onExternalSettingsChange()` | Event `atomd.settings.changed` (1.1) covers UI changes and synced settings (scope 1.3). Event `atomd.storage.changed` (1.21) covers plugin vault data received through sync. The plugin's own settings writes do not emit the settings event. |

For a manifest command `{"id":"inspect","title":"Inspect selection","when":"hasSelection"}`:

```ts
import { host } from "nsh";
import type { CommandContext } from "./atomd";
host.on<{ id: string; context: CommandContext }>("atomd.command", async ({ id, context }) => {
  if (id !== "inspect" || !context.path) return;
  const { text } = await host.call<{ text: string }>("atomd.editor.selection", { path: context.path });
  host.post("atomd.ui.notify", { message: text });
});
```

## Vault and FileManager

Every file call takes a visible vault-relative path and works on any file: notes,
attachments and other files alike. Text is UTF-8 `text`; binary content is base64
`data` (or `from`, a file in the plugin's own folder). Convert typed arrays with
NSH's `Buffer` from `buffer`. A document open in the editor is read and written as
the user sees it. Host file I/O rejects hidden paths and symlinks escaping the
vault. Obsidian's `DataWriteOptions` timestamp overrides have no equivalent. The
SDK helpers (`readFile`, `createFile`, `writeFile`, `editFile`, `process`,
`queryMarkdown`, `eachFile`) wrap these calls.

| Obsidian | Native atomd and API level |
| --- | --- |
| `TAbstractFile`, `TFile`, `TFolder` | Keep a string `path`. Derive basename, extension and parent from it. `atomd.vault.stat` (1.9) returns file/folder flags, size and timestamps (`created`). Paths change on rename. |
| `vault.adapter`, `vault.configDir` | There is no equivalent for an adapter object or access to hidden configuration by host file calls. Use specific vault operations and `atomd.storage.get` (1.21) / `atomd.storage.set` (1.21) for plugin data. |
| `vault.getName()`, `vault.getRoot()` | `host.params.vault` gives the root path (1.0). Derive a display name if needed. Omit `where` to query from the root. There is no equivalent for a live root `TFolder`. |
| `vault.getFileByPath()`, `getFolderByPath()`, `getAbstractFileByPath()` | `atomd.vault.stat` (1.9) with `{path}` returns `null` for a missing entry. Inspect `isFile` and `isFolder`. |
| `vault.create(path, data, options?)` | `atomd.vault.create` (1.60) with `{path, text: data}` (SDK `createFile`) creates any file and its parent folders, and rejects an existing path. |
| `vault.createBinary(path, ArrayBuffer, options?)` | `atomd.vault.create` (1.60) with `{path, data: base64}`, or `from` for a file in the plugin's own folder. |
| `vault.createFolder(path)` | `atomd.vault.createFolder` (1.23) with `{path}` creates the parent chain too. |
| `vault.read(file)`, `cachedRead(file)` | `atomd.vault.read` (1.60) (SDK `readFile`) returns `{path, size, hash, text}` for any UTF-8 file, as the editor shows it when open. There is no equivalent for choosing a cached read. |
| `Vault.readBinary(file)` | `atomd.vault.read` (1.60) with `{path, encoding: "base64"}` returns `data` (up to 32 MB). |
| `vault.getResourcePath(file)` | There is no equivalent for an app-protocol URL. Give an `image` element the vault path (1.8), or read the bytes with `atomd.vault.read` (1.60) and `encoding: "base64"`. |
| `vault.delete(file, force?)`, `trash(file, system)` | `atomd.vault.delete` (1.2) (SDK `deleteFile`) sends a file to system trash (deletes where unavailable). Folders are supported from 1.23. Declare the name explicitly. There is no equivalent for choosing the trash policy. |
| `vault.rename(file, newPath)`, `fileManager.renameFile()` | `atomd.vault.rename` (1.26) (SDK `renameFile`) with `{from, to}`. Link updates follow atomd's preference. Other files are supported from 1.19 and folders from 1.26. |
| `Vault.modify(file, data, options?)` | `atomd.vault.write` (1.60) (SDK `writeFile`) with `{path, text: data, ifHash?}` replaces the whole content of an existing file. For a few literal replacements use `atomd.vault.edit` (1.60) (SDK `editFile`) with `{path, edits: [{find, replace}]}`; an open document takes it as one undo step. |
| `Vault.modifyBinary(file, data, options?)` | `atomd.vault.write` (1.60) with `{path, data: base64}`. |
| `vault.append(file, data, options?)`, `process(file, fn, options?)` | The SDK's `process(path, fn)` reads with `atomd.vault.read` (1.60), transforms the text and writes with `atomd.vault.write` (1.60) and `ifHash`, retrying `ERR_CONFLICT`. Keep the transform free of side effects. |
| `vault.appendBinary(file, data, options?)` | There is no equivalent for an atomic append. For small files with one writer, combine the bytes from `atomd.vault.read` (1.60) with the new bytes and write them via `atomd.vault.write` (1.60) with `ifHash`. |
| `vault.copy(file, newPath)` | `atomd.vault.copy` (1.23) copies individual files. There is no equivalent for a folder copy. Create folders with `atomd.vault.createFolder` (1.23) and copy enumerated files separately. |
| `vault.getMarkdownFiles()` | `atomd.vault.files` (1.60) with `where: {field: "markdown", value: true}` pages the Markdown files (SDK `queryMarkdown`, or `eachFile` to iterate). Narrow with `{folder}`, sort and select fields, and follow `next` as `cursor`. |
| `vault.getFiles()`, `getAllLoadedFiles()`, `getAllFolders()`, `Vault.recurseChildren()` | Page `atomd.vault.files` (1.60) (SDK `queryFiles`, `eachFile`) for all files, with `{where: {folder}, limit, cursor}`. Derive populated folders from paths. There is no equivalent for a complete inventory of empty folders or a tree of loaded objects. For a known path use `atomd.vault.stat` (1.9). |
| `vault.on('create' / 'modify' / 'delete' / 'rename', …)` | Event `atomd.vault.changed` (1.60), heard when the plugin may call `atomd.vault.files` (1.60), batches `{changes: [{kind, path, from?, folder?}], all, links}` for all files and folders after the index has them. A rename has `kind: "renamed"` and `from` when detected; otherwise expect delete/create. For unsaved edits see event `atomd.editor.edited` (1.60), heard with `atomd.editor.read` (1.60). |
| Inherited `Events.on()`, `off()`, `offref()`, `trigger()` and `tryTrigger()` | Call the disposer returned by `host.on` to remove a subscription. There is no equivalent for triggering arbitrary vault events. For plugin-owned events use local dispatch or declare topics and call `atomd.plugins.emit` (1.22). |
| `fileManager.getNewFileParent()`, `createNewNote(options?)` | There is no equivalent for Obsidian's default parent/template rules. Choose path and content with `atomd.vault.create` (1.60). Invoke atomd's New note action via `atomd.commands.run` (1.29) with `id: "atomd:new-note"`. |
| `fileManager.promptForDeletion()`, `trashFile()` | Use `atomd.ui.confirm` (1.1) if needed, then `atomd.vault.delete` (1.2, folder support from 1.23). Treat a successful response as deletion and handle cancellation in the confirmation. |
| `fileManager.generateMarkdownLink()`, `getAvailablePathForAttachment()` | There is no equivalent for Obsidian's link preferences or reserving an attachment path. Build a Markdown link or wikilink from the target. `atomd.vault.attach` (1.60) with `{to: notePath, name, data}` writes a unique attachment and returns `{path, link, markdown}`. |

```ts
import { editFile, process } from "./atomd";
await process(path, (text) => text + "\n\nDone.\n");
await editFile(path, [{ find: "- [ ] Review", replace: "- [x] Review" }]);
```

## Metadata and links

| Obsidian | Native atomd and API level |
| --- | --- |
| `metadataCache.getFileCache(file)`, `getCache(path)` | `atomd.vault.metadata` (1.60) (SDK `getMetadata`) reads on demand, including unsaved editor text. It provides front matter, headings, links, embeds, block IDs, tags and tasks, with source positions, sections and list items. It returns `null` for a non-Markdown file. |
| `CachedMetadata`, `getAllTags(cache)`, `parseFrontMatterTags()` | Read `tags` (without `#`), `frontmatter` and `inlineTags` from `atomd.vault.metadata` (1.60). For vault-wide tag counts use `atomd.vault.tags` (1.60). |
| `metadataCache.resolvedLinks`, `unresolvedLinks` | Page `atomd.vault.links` (1.60) (SDK `getLinks`) without `from`/`to` via `{limit, cursor}`. Group `edges` and `unresolved` by `from`. Check `ready` to learn whether the saved index has finished loading. Pass `{from: path}` for one file's outgoing links. |
| `metadataCache.getBacklinksForFile(file)` | `atomd.vault.links` (1.60) with `{to: path}` returns the edges leading to the file. |
| `metadataCache.getFirstLinkpathDest(linkpath, sourcePath)` | `atomd.vault.resolve` (1.60) with `{from: sourcePath, links: [linkpath]}` returns destinations with `{path, subpath?, line?}`. Missing or ambiguous targets can yield a null path. |
| `metadataCache.fileToLinktext()` | There is no equivalent for Obsidian's preferred link spelling. Use the explicit path for a wikilink or compute a Markdown-relative link. |
| `metadataCache.on('changed' / 'deleted' / 'resolve' / 'resolved', …)` | Event `atomd.vault.changed` (1.60), heard when the plugin may call `atomd.vault.files` (1.60), arrives once per index batch with the created, modified, deleted and renamed paths, or `all: true`. `links: true` says links may now lead elsewhere or the first index finished (the `resolved` case). There is no equivalent for the per-file resolve callback. |
| `fileManager.processFrontMatter(file, fn, options?)` | Send an explicit `{path, set, remove}` patch with `atomd.vault.setFrontmatter` (1.60). It rejects invalid YAML and preserves unchanged entries. There is no equivalent for an atomic arbitrary JS mutation callback. |
| `registerPropertyType(name, type)` | There is no equivalent for global property UI types. Store typed YAML with `atomd.vault.setFrontmatter` (1.60) and provide the input in your own view. |

```ts
await host.call("atomd.vault.setFrontmatter", {
  path, set: { status: "done", reviewed: true }, remove: ["draft"],
});
```

## Workspace, views and events

| Obsidian | Native atomd and API level |
| --- | --- |
| `workspace.getActiveFile()`, `getActiveViewOfType(MarkdownView)`, `activeEditor` | `atomd.editor.read` (1.60) (SDK `readEditor`) gives the document open in the editor as `{path, text, hash, selection}`, or `null`. Use event `atomd.command` (1.0) for a command's target. There is no equivalent for a live view instance. |
| `workspace.getLeaf()`, `getLeftLeaf()`, `getRightLeaf()`, `ensureSideLeaf()`, `createLeafBySplit()`, `createLeafInParent()`, `splitActiveLeaf()` | `atomd.workspace.openView` (1.5) returns your view's leaf ID. Request a dock or split via `placement` (1.13). For workspace layout read `atomd.workspace.get` (1.15) and use `atomd.workspace.apply` (1.15), e.g. `addPanel` with `target: {beside, side}`. |
| `getLeafById()`, `getGroupLeaves()`, `getMostRecentLeaf()`, `getLeavesOfType()`, `iterateRootLeaves()`, `iterateAllLeaves()` | `atomd.workspace.leaves` (1.5) lists your plugin's tabs. `atomd.workspace.get` (1.15) gives all leaves, focus and layout for filtering or traversal. There is no equivalent for an MRU leaf lookup. |
| `setActiveLeaf()`, `revealLeaf()`, `detachLeavesOfType()`, `WorkspaceLeaf.detach()`, `setPinned()`, `togglePinned()`, `setGroup()`, `setGroupMember()` | Apply `selectPanel`, `closePanel`, `setPinned` or `movePanel` via `atomd.workspace.apply` (1.15) with the revision from `atomd.workspace.get` (1.15). `atomd.workspace.closeView` (1.5) closes your own normal view tabs. There is no equivalent for linked leaf groups. |
| `workspace.getLayout()`, `changeLayout()`, `requestSaveLayout` | `atomd.workspace.get` (1.15) returns the layout. `atomd.workspace.apply` (1.15) supports `setLayout` with atomd's layout schema. The host saves workspace state. |
| `workspace.duplicateLeaf()`, `moveLeafToPopout()`, `openPopoutLeaf()` | There is no equivalent for cloning arbitrary tabs or pop-outs. For a non-singleton plugin view, open another instance with `atomd.workspace.openView` (1.5) and pass its JSON state. |
| `registerView()`, `ItemView`, `WorkspaceLeaf.open(view)` | Declare `contributes.views` (1.5). Respond to event `atomd.view.open` (1.5) with `atomd.ui.render` (1.0, `leaf` addressing from 1.5) and handle controls via event `atomd.view.event` (1.0, the `leaf` field from 1.5). Custom TSX uses `kind: "app"` (1.11), drawn on macOS, Windows and iOS. |
| `ItemView.addAction()`, `View.getDisplayText()`, `getIcon()` | Put icon buttons in a spec view's `actions`. Name its tab with `atomd.view.setTitle` (1.5). |
| `WorkspaceLeaf.getViewState()`, `setViewState()`, `getEphemeralState()`, `setEphemeralState()`, `loadIfDeferred()` | Persist your own view's JSON with `atomd.view.setState` (1.5) and recover it from event `atomd.view.open` (1.5). Keep ephemeral values in memory by leaf ID. There is no equivalent for reading other plugins' state or forcing their instances to load. |
| `registerExtensions(extensions, viewType)` | Set `contributes.views[].extensions` (1.19). Each file gets a spec tab with `state.path`. Read and write the file with `atomd.vault.read` (1.60) and `atomd.vault.write` (1.60). |
| `workspace.openLinkText(linktext, sourcePath, newLeaf?, openViewState?)`, `WorkspaceLeaf.openFile()` | Resolve `{from, links: [linktext]}` via `atomd.vault.resolve` (1.60). Open the resolved note with `atomd.workspace.open` (1.1) using `line` when present. There is no equivalent for the per-call leaf and open-state arguments on the note opener. `contributes.openPolicy` (1.15) controls ordinary note clicks. |
| `workspace.onLayoutReady()`, `layoutReady` | There is no equivalent for a layout-ready flag or callback. Register listeners during activation (1.10) and draw plugin tabs on event `atomd.view.open` (1.5). |
| `workspace.on('file-open' / 'editor-change' / 'quick-preview', …)` | Event `atomd.editor.changed` (1.60) `{path}` (or `{path: null}`) covers switches of the document in the editor, and event `atomd.editor.edited` (1.60) `{path}` debounced edits (SDK `onEditorChanged`, `onEditorEdited`). Declare `atomd.editor.read` (1.60). There is no equivalent for Obsidian's quick-preview event. |
| `workspace.on('active-leaf-change' / 'layout-change' / 'resize', …)` | Event `atomd.workspace.leafActive` (1.15) and event `atomd.workspace.changed` (1.15) report focus and layout changes, gated by `atomd.workspace.get` (1.15). There is no equivalent for a generic window-resize event. Let native layout size your view. |
| `workspace.on('css-change', …)` | Event `atomd.app.changed` (1.23) and `host.params.theme` (1.23) report theme changes. There is no equivalent for observing host CSS. Use theme tokens. |
| `workspace.on('window-open' / 'window-close' / 'quit', …)`, `WorkspaceLeaf.on('group-change' / 'pinned-change', …)` | There is no equivalent for native window/quit hooks or linked-group events. For tab changes use event `atomd.workspace.changed` (1.15) and diff snapshots from `atomd.workspace.get` (1.15). Persist during use. |
| `workspace.on('editor-paste' / 'editor-drop', …)` | `contributes.editorPaste` and `atomd.editor.paste` (1.24) handle text paste/drop with a sequence and versioned positions. Declare the host name explicitly. There is no equivalent for DOM clipboard/drop events. Files follow atomd's normal paste behavior. |
| `workspace.on('file-menu' / 'files-menu' / 'editor-menu' / 'url-menu' / 'property-menu', …)` | See the menu mappings below for the contributions and event levels. |

```ts
const { links: [link] } = await host.call<{ links: { path: string | null; line?: number | null }[] }>(
  "atomd.vault.resolve", { from: path, links: ["Plan#Next"] },
);
if (link.path?.endsWith(".md")) {
  await host.call("atomd.workspace.open", { path: link.path, line: link.line ?? undefined });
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
| `getValue()`, `getLine()`, `lineCount()`, `lastLine()` | `atomd.vault.read` (1.60) returns `text` by path, including unsaved open text. `atomd.editor.read` (1.60) reads the document open in the editor. Split on newlines for source lines. |
| `setValue()`, `setLine()`, `processLines()` | The SDK's `process` helper uses `atomd.vault.read` (1.60) and `atomd.vault.write` (1.60) with `ifHash`. Transform source lines in JS. For unique literal replacements use `atomd.vault.edit` (1.60), one undo step in an open note. |
| `getSelection()`, `somethingSelected()`, `getCursor()`, `listSelections()` | `atomd.editor.selection` (1.3) gives one range with `from`, `to`, `empty`, `text` and `markdown`. The `version` field is available from 1.16. There is no equivalent for multiple cursors or head/anchor direction. |
| `getRange()`, `wordAt()`, `posToOffset()`, `offsetToPos()` | There is no equivalent for arbitrary Obsidian position conversion. For source ranges use string operations on `atomd.vault.read` (1.60). For positions in a rich-text block use `atomd.editor.textblocks` (1.16) and `block.from + index`. |
| `replaceSelection(text, origin?)`, `replaceRange(text, from, to?, origin?)` | `atomd.editor.replaceSelection` (1.2) or `atomd.editor.replaceRange` (1.3). Multiline text is pasted as Markdown blocks. There is no equivalent for the origin argument. |
| `setCursor()`, `setSelection()`, `setSelections()` | `atomd.editor.setSelection` (1.6) with `{path, from, to?}`. Omit `to` for a caret. There is no equivalent for multiple ranges. |
| `focus()`, `blur()`, `hasFocus()`, `getScrollInfo()`, `scrollTo()`, `scrollIntoView()` | `atomd.editor.setSelection` (1.6) can focus and scroll to a position. `editorFocused` can gate a command (1.24). There is no equivalent for blur, pixel scroll state or coordinate scrolling. |
| `undo()`, `redo()`, `exec(EditorCommandName)` | `atomd.editor.exec` (1.3) invokes supported editor commands such as `undo` and `redo`. Translate unsupported motions and edits with `atomd.editor.setSelection` (1.6) and `atomd.editor.transaction` (1.24). |
| `transaction(tx, origin?)` | `atomd.editor.transaction` (1.24) takes versioned rich-text changes and optional post-edit selection, in one undo step. Get the version from `atomd.editor.selection` (1.3, the `version` field from 1.16) or `context.editor` for an editor key (1.24). |
| `registerEditorSuggest()`, `EditorSuggest.onTrigger()`, `getSuggestions()`, `renderSuggestion()`, `selectSuggestion()` | Declare `contributes.suggest` (1.6) with a trigger. Reply to event `atomd.suggest.query` (1.6) via `atomd.suggest.items` (1.6) with `seq` and `label`/`detail`/`icon`/`insert` fields. An action can use event `atomd.suggest.select` (1.6). There is no equivalent for DOM rows or arbitrary synchronous triggers. |
| `registerMarkdownCodeBlockProcessor(language, handler, sortOrder?)` | Declare `contributes.codeBlocks: [{language}]` (1.2). Post `atomd.ui.block` (1.2) with `{key, body}` after event `atomd.codeblock.render` (1.2). Use native elements. |
| `registerMarkdownPostProcessor()`, `MarkdownPostProcessorContext.addChild()`, `MarkdownRenderChild` | There is no equivalent for mutating rendered note DOM. Own a fenced renderer or embed renderer (`contributes.embeds` 1.27). Use `atomd.ui.block` (1.2, embeds from 1.27) or show generated Markdown in your own view. |
| `registerEditorExtension()`, CodeMirror 6 decorations, state fields, keymaps, widgets and transaction filters | `atomd.editor.textblocks` (1.16) and `atomd.editor.decorate` (1.16) implement paint-only range/line marks. `contributes.editorMarks` (1.16) applies regex marks in the host. Use `keybindings` with `context: "editor"` (1.46) for keys or `contributes.suggest` (1.6) for completions. There is no equivalent for arbitrary editor state, inline widgets or synchronous transaction filters. |

```ts
host.on<{ key: string; language: string; source: string }>("atomd.codeblock.render", ({ key, language, source }) => {
  if (language === "summary") {
    host.post("atomd.ui.block", { key, body: [{ type: "text", text: source.trim() }] });
  }
});
```

## UI, menus and utilities

| Obsidian | Native atomd and API level |
| --- | --- |
| `new Notice(message, duration?)`, `Notice.setMessage()`, `hide()` | Post `atomd.ui.notify` (1.0) with `{message: "Saved"}`. There is no equivalent for document fragments, custom duration or toast mutation/dismissal. Use `atomd.ui.status` (1.1) for a persistent updateable line. |
| `Modal`, `onOpen()`, `onClose()`, `open()`, `close()` | Use `atomd.ui.prompt` (1.1), `atomd.ui.confirm` (1.1), or `atomd.ui.modal` (1.18) with native elements. Close the latter via `atomd.ui.closeModal` (1.18). Await dialogs with `{timeout: 0}`. |
| `SuggestModal`, `FuzzySuggestModal` | `atomd.ui.pick` (1.1) filters supplied `{id, label, detail?, icon?}` items and returns ID or `null`. There is no equivalent for custom scoring, DOM rows or replacing the list as the user types. Use your own view for those interactions. |
| `Menu`, `MenuItem`, `showAtMouseEvent()`, `showAtPosition()` | `Menu` and `MenuItem` of the SDK helpers (atomd.ts), over `atomd.ui.menu` (1.38): `addItem` with `setTitle`, `setIcon`, `setChecked`, `setDisabled`, `setWarning`, `setSection`, `onClick`; `addSeparator`, `showAtMouseEvent(e)` (a panel's press, `e.pagePosition`), `showAtPosition({x, y})`, `hide`, `onHide`. atomd draws it (a sheet on a phone). No submenus. |
| `file-menu`, `files-menu`, `editor-menu`, `url-menu`, `property-menu` | Declare `contributes.menus.file` and `.editor` (1.1), `.tab` (1.18) or multi-selection `.files` (1.26). Filter with `when` (1.9). Populate declared submenus ahead via `atomd.ui.setMenu` (1.18) and handle event `atomd.menu.select` (1.18). There is no equivalent for link/property context menus or synchronous mutation at menu open. |
| `containerEl.createEl()`, `contentEl`, DOM listeners, HTML/CSS | There is no equivalent for access to host DOM. Compose spec elements (`column`, `row`, `text`, `button`) with `atomd.ui.render` (1.0), or use a `kind: "app"` panel (1.11) with `nsh/base` and the template's `atomd-ui.tsx`. |
| `registerHoverLinkSource()` and custom link previews | Declare `contributes.linkPreview` and answer with `atomd.link.preview` (1.24) and a spec body. There is no equivalent for DOM popover sources or replacing built-in note previews. |
| `requestUrl()`, `request()` | Use NSH `fetch` with the destination allowed by `network`. Read the response via `json()`, `text()` or `arrayBuffer()`. NSH runtime. |
| `registerInterval(window.setInterval(…))` | Use NSH `setInterval`/`clearInterval`. Timers belong to the VM. Use startup activation (1.10) if the timer must start at launch. |
| `moment` | There is no equivalent for a bundled Moment instance. Use `Date` or bundle a QuickJS-compatible library. |
| `Platform` | `Platform` of the SDK helpers (atomd.ts, 1.37): `isDesktop`, `isMobile`, `isMacOS`, `isWin`, `isLinux`, `isIosApp`, `isAndroidApp`, `isPhone`, `isTablet` and `name`. Manifest `platforms` and command `when` keys `platform`/`mobile` (1.9) decide where it runs and what shows. No Electron, Capacitor or Safari flags. |
| `registerObsidianProtocolHandler(action, handler)` | Declare `contributes.uri` and listen for event `atomd.uri.opened` (1.25). External links use `atomd://plugin/<id>/<action>`. For outbound web links use `atomd.app.openUrl` (1.23). |
| `registerBasesView()`, `registerCliHandler()` | There is no equivalent for a Bases renderer or extending the CLI. Use a plugin view with a `table` element (1.8) or expose a manifest command (1.0). |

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
| `onload()` subscribes to `file-open`, `layout-change` and debounced `editor-change` | Start on `onStartup` (1.10), handle event `atomd.editor.changed` (1.60) and event `atomd.editor.edited` (1.60), and read current Markdown via `atomd.editor.read` (1.60). The host debounces edits. |
| `addStatusBarItem()` and `setText()` | Post `atomd.ui.status` (1.1) with the whole note's reading time. |
| `PluginSettingTab`, `loadData()`, `saveData()` | Declare reading speed, format and suffix in `contributes.settings` (1.1). Read via `atomd.settings.get` (1.1), and refresh on event `atomd.settings.changed` (1.1). |
| `editorCallback` opens a `Modal` with `Editor.getSelection()` | Gate the command with `noteOpen` (1.9), get selected text with `atomd.editor.selection` (1.3), and show a `text` element in `atomd.ui.modal` (1.18). An empty selection has a zero estimate. |
