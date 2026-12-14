# Porting a SiYuan plugin to atomd

[Simplified Chinese](zh-CN/porting-siyuan.md)

SiYuan stores a database of blocks. A document is a root block with a stable ID.
Its storage path uses IDs and its human-readable path uses titles. Atomd stores
Markdown files in one active filesystem vault. Address a note by its visible
vault-relative path (`Work/Plan.md`), and a named block by its note path plus a
Markdown `^id` anchor. Ordinary blocks have no permanent ID. An import needs a
mapping from SiYuan notebook/document/block IDs to new paths and anchors. Choose
how a parent document and its children become a note and a folder, and rewrite
`((id 'label'))` references to Markdown links or wikilinks. A folder has no
notebook settings or independent open/closed state.

The tables give each host name's level in `HOST_API`. Additional levels apply to
fields, events and contributions. Subscribe to entries marked “event” with
`host.on`. Use the highest level you rely on for `minApi`. See [the plugin spec](plugins.md)
and [the plugin guide](plugin-guide.md).

SiYuan signatures follow [Petal's siyuan.d.ts at 2dcef8b](https://github.com/siyuan-note/petal/blob/2dcef8bc6941c946fab39f7f54ab07f1a8de01ca/siyuan.d.ts)
and its [generated kernel route types](https://github.com/siyuan-note/petal/blob/2dcef8bc6941c946fab39f7f54ab07f1a8de01ca/types/api/index.d.ts).
Request and result semantics follow the [kernel API document at c901a60](https://github.com/siyuan-note/siyuan/blob/c901a60323f3ad22867145f16ace0cface627b5a/docs/API.md).
Routes cited only from the generated types are typed frontend dependencies.
The kernel document treats endpoints with dedicated sections as public API.

## Lifecycle, commands and views

| SiYuan | Native atomd and API level |
| --- | --- |
| `Plugin.onload()` | Register listeners at the TSX entry's top level. Manifest contributions (commands and sidebar at 1.0) describe entry points. Activation (1.10) starts on first use. Add `"activation": ["onStartup"]` to receive background events from launch. |
| `Plugin.onLayoutReady()` | There is no equivalent for a global “layout and kernel ready” callback. Draw on event `atomd.view.open` (1.5), or use `atomd.vault.status` (1.60) and event `atomd.vault.changed` (1.60) (its `links: true` batch marks the first finished index) when waiting for the saved index. |
| `Plugin.onunload()`, `uninstall()` | There is no equivalent for disable/uninstall hooks. The VM, listeners and plugin-owned UI stop together. Persist state when it changes. Release your per-leaf caches on event `atomd.view.close` (1.5). |
| `Plugin.onDataChanged(reason?)` | Event `atomd.storage.changed` (1.21) reports keys received in vault-state sync. Event `atomd.settings.changed` (1.1) reports settings changes from UI or sync (scope 1.3). There is no equivalent for arbitrary plugin-directory overwrites. |
| `addCommand({langKey, langText, callback, execute, …})` | Declare `contributes.commands: [{id, title}]` and handle event `atomd.command` (1.0). `context.path` names the note or menu target. Add a `contributes.keybindings` entry `{key: "mod+shift+k", command}` (1.46) in place of a SiYuan shortcut such as `⇧⌘K`. |
| `ICommand.when` / `enabled`, `editorCallback`, `fileTreeCallback`, `dockCallback`, `globalCallback`, `customHotkey` / `hotkeys` | Use `commands[].when` (1.9) over context, `menus.file`/`.editor` (1.1), and `keybindings` with `context: "editor"` (1.46) for in-editor keys. Set custom state through `atomd.context.set` (1.9). There is no equivalent for synchronous callbacks that decide availability, a dock-specialized callback or OS-wide shortcuts. |
| `addTopBar({icon, title, callback, position, element, contextMenu})`, `removeTopBar()` | Declare `contributes.ribbon` (1.4) with a command or sidebar target, or a tab view (1.5). There is no equivalent for custom DOM, right/left placement, a per-button context-menu callback or dynamic removal of a ribbon declaration. |
| `addBreadcrumbButton()`, `removeBreadcrumbButton()`, `addToolbarItem()`, `removeToolbarItem()`, `updateProtyleToolbar()` | Use `contributes.toolbarItems` (1.3) for an editor toolbar action, updating its visibility and state with `atomd.ui.toolbar` (1.3). For file actions use `contributes.menus.file` (1.1). There is no equivalent for direct breadcrumb insertion or mutating the host's DOM toolbar. |
| `addStatusBar({element, position})` | Post `atomd.ui.status` (1.1) with text, icon and tooltip. Named items (1.23) can act on event `atomd.view.event` (1.0) with `view: "status"`. There is no equivalent for supplying or positioning an HTMLElement. |
| `addDock({config, data, type, init, …})`, `removeDock()` | Declare `contributes.views` (1.5) with `singleton: true` and `placement: "left"`, `"right"` or `"bottom"` (1.13). Add `lifecycle: "panel"` (1.14) for a fixed tab that can be shown/hidden. Open or show it via `atomd.workspace.openView` (1.5). There is no equivalent for the six positional subdivisions, exact dock index or dynamic fixed-dock removal. |
| `addTab({type, init, update, resize, destroy, …})` and `openTab({app, custom: {id, icon, title, data}})` | Declare a view (1.5), open via `atomd.workspace.openView` (1.5) with `{view, state}`, and draw via `atomd.ui.render` (1.0, `leaf` addressing from 1.5) on event `atomd.view.open` (1.5). Custom TSX panels (1.11) draw on macOS, Windows and iOS. Plugin tabs cannot be opened on phones. |
| `getOpenedTab()`, `Custom.data`, `Custom.element` | `atomd.workspace.leaves` (1.5) lists your tabs. Save JSON on a leaf with `atomd.view.setState` (1.5), get it back on event `atomd.view.open` (1.5), and handle element IDs through event `atomd.view.event` (1.0). There is no equivalent for direct DOM access. |
| `openTab({app, doc: {id, …}})`, `openMobileFileById()` | Translate the ID to a Markdown path and optional anchor line, then call `atomd.workspace.open` (1.1) with `{path, line?}`. There is no equivalent for opening a SiYuan PDF annotation, search or flashcard tab. Use a plugin view for a custom result list. |
| `addIcons(svg)` | Use built-in icon names, an SVG asset for a ribbon (1.4), or a manifest `contributes.iconPacks` contribution (1.12). |

For example, declare `{"id":"recent","title":"Recent notes","singleton":true,"placement":"left"}`
in `contributes.views` and open it with `host.call("atomd.workspace.openView", {view: "recent"})`.

```ts
import { host } from "nsh";
host.on<{ leaf: string; view: string }>("atomd.view.open", ({ leaf, view }) => {
  if (view === "recent") {
    host.post("atomd.ui.render", { leaf, content: { body: [{ type: "text", text: "Recent notes" }] } });
  }
});
```

## Messages, settings, storage and locale

| SiYuan | Native atomd and API level |
| --- | --- |
| `showMessage(text, timeout?, type?, id?)`, `showMessage` updates, `/api/notification/pushMsg`, `/api/notification/pushErrMsg` | Post `atomd.ui.notify` (1.0) with `{message}`. There is no equivalent for timeout, type or a replaceable toast ID. For a persistent updateable line post `atomd.ui.status` (1.1), or render a `text` element with `tone: "danger"`. |
| `confirm()`, `openInputDialog()`, `new Dialog({content, …})` | Use `atomd.ui.confirm` (1.1), `atomd.ui.prompt` (1.1), or `atomd.ui.modal` (1.18) with `body` of `input`, `text`, `toggle` and other native elements. Await with `{timeout: 0}` and handle cancellation. Close by ID via `atomd.ui.closeModal` (1.18). There is no equivalent for HTML content, manual geometry or DOM binding. |
| `Menu`, `subMenu` | Use `contributes.menus` (1.1). Dynamic items go in declared submenus via `atomd.ui.setMenu` (1.18). For an explicit choice use `atomd.ui.pick` (1.1). There is no equivalent for arbitrary positioned menus. |
| `Setting.addItem({actionElement, …})`, `Plugin.setting`, `openSetting()` | Declare typed `contributes.settings` (1.1) or a custom `contributes.settingsView` (1.27) reached through the plugin's Options. Use `atomd.ui.render` (1.0) with `view: "settings"` (1.27) for a spec settings page. There is no equivalent for opening a separate native settings window or passing custom HTML controls. |
| `loadData(storageName)`, `saveData(storageName, content)`, `removeData(storageName)` | Use a JSON key with `atomd.storage.get` (1.21), `atomd.storage.set` (1.21) and `atomd.storage.delete` (1.21). Missing keys read as `null`. Pick `scope: "vault"` to sync with the vault (default `device`). Use `atomd.settings.get` (1.1) / `atomd.settings.set` (1.1) for declared preferences. |
| `loadPublishData()`, `savePublishData()` | There is no equivalent for administrator-approved publishing snapshots. Use plugin storage for private in-app state or export explicitly selected content as a note. |
| `getSecret()`, `getVariable()` | There is no equivalent for the SiYuan global secret/variable vault. Use plugin-owned `contributes.settings` (1.1) with `secret` for a masked device-local value or `string` for ordinary settings. Read with `atomd.settings.get` (1.1). |
| `this.i18n`, `i18n/en_US.json` etc. | Put messages in `i18n/<locale>.json` (1.31). Use `%key%` in the manifest and the template's `t(key, vars?)` in plugin code. The helper selects a locale using `host.params.locale` (1.23). Redraw dynamic UI on event `atomd.app.changed` (1.23). |
| `getFrontend()`, `getBackend()` | Manifest `platforms` gates OS support. Use `when` keys `platform` and `mobile` (1.9) or NSH's `process.platform` in plugin code. There is no equivalent for frontend browser/dedicated-window distinctions or SiYuan backend types. |

## Event bus and Protyle

SiYuan `plugin.eventBus.on/once/off` listeners receive `CustomEvent.detail`.
Atomd `host.on` receives the JSON payload directly. Register it before the action
or activation event you need. Call the returned disposer to unsubscribe. For a
one-shot handler, dispose it on the first matching payload.

| SiYuan | Native atomd and API level |
| --- | --- |
| `switch-protyle`, `loaded-protyle-static`, `destroy-protyle` | Event `atomd.editor.changed` (1.60) follows the document in the editor, including `{path: null}`, heard with `atomd.editor.read` (1.60). Event `atomd.workspace.changed` (1.15) gives opened/closed leaves when `atomd.workspace.get` (1.15) is granted. There is no equivalent for per-Protyle instances. |
| `loaded-protyle-dynamic`, `switch-protyle-mode` | There is no equivalent for dynamic DOM loading or Protyle editor-mode hooks. Listen for event `atomd.editor.edited` (1.60), heard with `atomd.editor.read` (1.60), to refresh data after typing. |
| `click-blockicon`, `click-editortitleicon`, `open-menu-content`, `open-menu-doctree` | Use `contributes.menus.editor`/`.file` (1.1), multi-file `.files` (1.26) or `.tab` (1.18). `commands[].when` (1.9) filters the command. Event `atomd.command` (1.0) carries its context. There is no equivalent for intercepting a specific SiYuan menu opening or inspecting its DOM. |
| `open-menu-av`, `open-menu-blockref`, `open-menu-breadcrumbmore`, `open-menu-fileannotationref`, `open-menu-image`, `open-menu-link`, `open-menu-tag`, `open-menu-inbox`, `common-menu-open`, `common-menu-closed` | There is no equivalent for these host menu lifecycles. Expose your actions in a manifest menu (1.1), submenu (1.18) or plugin panel (1.11). |
| `click-editorcontent`, `click-pdf`, `open-noneditableblock` | There is no equivalent for raw DOM clicks, PDF callbacks or block rendering interception. For cursor changes use event `atomd.editor.selectionChanged` (1.23) gated by `atomd.editor.selection` (1.3). For plugin-owned UI use event `atomd.view.event` (1.0). |
| `paste` | `contributes.editorPaste` (1.24) and event `atomd.editor.paste` (1.24) intercept supported text paste/drop. Reply via `atomd.editor.paste` (1.24), declared by name, using `seq`. There is no equivalent for `textHTML`, `siyuanHTML` or filesystem/file-list interception. |
| `before-upload-assets`, `open-asset` | There is no equivalent for global upload/pre-open interceptor hooks. For explicit attachment creation use `atomd.vault.attach` (1.60) and insert its returned Markdown. |
| `open-link`, `open-siyuan-url-block`, `open-siyuan-url-plugin` | There is no equivalent for intercepting arbitrary link clicks or handling `siyuan://`. For your own incoming routes declare `contributes.uri` and handle event `atomd.uri.opened` (1.25). For outgoing web URLs use `atomd.app.openUrl` (1.23). |
| `before-show-tooltip`, `before-hide-tooltip` | There is no equivalent for observing or replacing host tooltips. Supply a tooltip on your own status item with `atomd.ui.status` (1.1), or use `contributes.linkPreview` and `atomd.link.preview` (1.24) for matching non-note link previews. |
| `input-search`, `before-search-results-render` | There is no equivalent for intercepting built-in search or rendering its results. Run `atomd.vault.search` (1.60) for full text or `atomd.vault.files` (1.60) for fields, and draw your own result view. |
| `ws-main`, `sync-start`, `sync-end`, `sync-fail`, `opened-notebook`, `closed-notebook` | There is no equivalent for the kernel WebSocket stream, notebook events or sync lifecycle. Use event `atomd.vault.changed` (1.60), heard with `atomd.vault.files` (1.60), for file changes, or event `atomd.storage.changed` (1.21) for your synced state. |
| `eventBus.emit()` for plugin communication | Declare `contributes.events` and emit via `atomd.plugins.emit` (1.22). Consumers declare an exact `atomd.plugins.listen:<plugin>:<topic>` grant in `nsh.json` and receive event `atomd.plugins.event` (1.22). For communication within one VM use a local function. |
| `click-flashcard-action`, `flashcard-review-session-started`, `flashcard-review-card-shown`, `flashcard-review-answer-revealed`, `flashcard-review-rating-submitted`, `flashcard-review-rating-completed`, `flashcard-review-undone`, `flashcard-review-session-ended` | There is no equivalent for host flashcard sessions or scheduling hooks. A plugin can implement its own study view (1.5) and store its state with `atomd.storage.set` (1.21). |
| `lock-screen`, `mobile-keyboard-show`, `mobile-keyboard-hide`, `kernel-plugin-state-change` | There is no equivalent for these platform and kernel lifecycle events. Use normal view activation/close and let native layout handle sizing. |
| `code-language-update`, `code-language-change` | There is no equivalent for changing the built-in language picker or listening for its selection. Declare `contributes.codeBlocks` (1.2) for fences your plugin renders. |
| `Protyle` / `IProtyle`, `getActiveEditor()`, `getAllEditor()`, `Protyle.insert()` | Use `atomd.editor.read` (1.60) or command `context.path` for the target. Insert Markdown at its cursor via `atomd.editor.insert` (1.1), or use `atomd.editor.transaction` (1.24) with a live position and version. There is no equivalent for constructing or extending the built-in editor or working with Protyle's DOM. |
| `plugin.protyleSlash`, `protyleOptions` | There is no equivalent for registering in the built-in slash menu or overriding editor options. Use a manifest command (1.0) or toolbar action (1.3). For typed suggestions, `contributes.suggest` and `atomd.suggest.items` (1.6) accept a custom punctuation trigger. `/` is reserved. |
| `Plugin.updateCards(options)` | There is no equivalent for changing the host's flashcard queue. Sort the cards in a plugin-owned study view (1.5). |

## Kernel API and data migration

`fetchPost(path, data, callback)` supplies the kernel envelope to the callback
and returns `Promise<void>`. `fetchSyncPost(path, data)` resolves to the response.
On the JSON HTTP endpoints, read
`{code, msg, data}` and handle nonzero `code`. For native atomd use `host.call`
and handle rejections. The resolved value is endpoint-specific. For an external
HTTP service use NSH `fetch` with an allowed `network` destination.

| SiYuan | Native atomd and API level |
| --- | --- |
| `/api/notebook/lsNotebooks`, `/api/notebook/openNotebook`, `/api/notebook/closeNotebook` | There is no equivalent for kernel-level listing and switching notebooks. Work in the active vault (`host.params.vault`, 1.0), or represent notebooks as folders and list their notes with `atomd.vault.files` (1.60) and a `{folder}` condition. |
| `/api/notebook/createNotebook`, `/api/notebook/renameNotebook`, `/api/notebook/removeNotebook` | For notebook-as-folder use `atomd.vault.createFolder` (1.23), `atomd.vault.rename` (1.26) and `atomd.vault.delete` (1.2, folder support from 1.23). There is no equivalent for creating or removing a vault through these calls. |
| `/api/notebook/getNotebookConf`, `/api/notebook/setNotebookConf`, `/api/notebook/reorder` | There is no equivalent for per-notebook config and ordering. Store your plugin settings separately, or keep an ordered list in `atomd.storage.set` (1.21) for your own view. |
| `/api/filetree/createDocWithMd`, `/api/filetree/createDocByParent` | Choose a vault-relative `.md` path and pass `{path, text}` to `atomd.vault.create` (1.60). It creates missing folders and rejects an existing path. There is no equivalent for parent-document IDs, same-name sibling documents or SiYuan's revision-checked creation plans. |
| `/api/filetree/listDocTree`, `/api/filetree/listDocsByPath`, `/api/filetree/listDocTreeRange` | Petal types these routes. Page files under a folder with `atomd.vault.files` (1.60) (SDK `queryMarkdown` for notes only, `eachFile` to iterate), sorted and filtered, with `{folder}` matching descendants or `field: "folder"` for direct contents. Rebuild hierarchies from paths. There is no equivalent for empty folders or tree order in these listings. |
| `/api/filetree/resolveDocPath`, `/api/filetree/getDocPaths`, `/api/filetree/getPathByID`, `/api/filetree/getHPathByPath`, `/api/filetree/getHPathByID`, `/api/filetree/getIDsByHPath` | There is no equivalent for stable document-ID lookup or storage/human-path conversion. Keep an import ID-to-path map. Use `atomd.vault.stat` (1.9) to verify an exact path or `atomd.vault.resolve` (1.60) to resolve links from a source note. |
| `/api/filetree/renameDoc`, `/api/filetree/renameDocByID`, `/api/filetree/moveDocs`, `/api/filetree/moveDocsByID` | Resolve old IDs to paths, then `atomd.vault.rename` (1.26) with `{from, to}` for each note or folder. Link updates follow atomd's preference. There is no equivalent for a single batch move or for automatic child moves when a parent is represented by both a file and a folder. |
| `/api/filetree/removeDoc`, `/api/filetree/removeDocByID` | `atomd.vault.delete` (1.2) moves a file to trash (or deletes where trash is unavailable). Folders work from 1.23. Declare it by name. Apply the same import hierarchy rule when deciding what to remove. |
| `/api/filetree/reorderDocs`, `/api/filetree/setSort`, `/api/filetree/setDocSortMode` | There is no equivalent for setting the native tree's per-parent order. Sort results in your own view or add filename prefixes if ordering belongs in the files. |
| `/api/block/getDocInfo`, `/api/block/getDocTitle`, `/api/export/exportMdContent` | Petal types the block routes. The kernel doc covers export. Get note source and hash via `atomd.vault.read` (1.60), timestamps via `atomd.vault.stat` (1.9), properties and headings via `atomd.vault.metadata` (1.60). For indexed fields in bulk use `atomd.vault.files` (1.60). There is no equivalent for SiYuan IAL, rich title source or a separate export conversion. |
| `/api/block/insertBlock`, `/api/block/prependBlock`, `/api/block/appendBlock` (`dataType: "markdown"` or `"dom"`) | For editor insertion use `atomd.editor.insert` (1.1), or target a live range via `atomd.editor.transaction` (1.24). Otherwise compute the Markdown edit from `atomd.vault.read` (1.60) and commit via `atomd.vault.edit` (1.60) (unique `find`/`replace` pairs) or `atomd.vault.write` (1.60), with `ifHash`. There is no equivalent for DOM payloads or assigning children by parent block ID. |
| `/api/block/updateBlock`, `/api/block/deleteBlock`, `/api/block/moveBlock` | There is no equivalent for an ID-addressed kernel mutation. Locate `^id` and source positions via `atomd.vault.metadata` (1.60), then locate the intended Markdown range in the same source snapshot and write with `atomd.vault.edit` (1.60) or `atomd.vault.write` (1.60) and `ifHash`. For live positions use `atomd.editor.transaction` (1.24). Cross-file moves require two edits and have no shared transaction. |
| `/api/block/getBlockKramdown`, `/api/block/getChildBlocks` | There is no equivalent for Kramdown or a block tree of stable IDs. Use `atomd.vault.metadata` (1.60) (blocks, positions and sections) and `atomd.vault.read` (1.60) to inspect Markdown sections/list items. The anchor's position is where the marker appears. Derive the containing block before editing. |
| `/api/block/foldBlock`, `/api/block/unfoldBlock`, `/api/block/transferBlockRef` | There is no equivalent for kernel fold state or retargeting all references by ID. Use a collapsible plugin view for presentation, or explicitly rewrite affected Markdown references with hash-guarded `atomd.vault.edit` (1.60). |
| `/api/attr/getBlockAttrs` (`{id}`), `/api/attr/setBlockAttrs` (`{id, attrs}`) | SiYuan returns an attribute map and requires a `custom-` prefix for user attributes. For document attributes read `atomd.vault.metadata` (1.60) and write typed YAML via `atomd.vault.setFrontmatter` (1.60) with `{path, set, remove}`. There is no equivalent for arbitrary per-block attributes. Store plugin-owned records keyed by a migrated ID or by note path plus anchor. |
| `/api/query/sql` | Translate document filters, projections, sorts and pagination into `atomd.vault.files` (1.60) with `where`, `select`, `sort`, `limit` and `cursor` (the previous page's `next`; `total: true` counts). Use `atomd.vault.tasks` (1.60) for Markdown tasks and `atomd.vault.search` (1.60) for full text. There is no equivalent for raw SQL, joins, arbitrary block scans or SiYuan database/attribute-view tables. |
| `/api/sqlite/flushTransaction` | There is no equivalent for flushing the index synchronously. Use `atomd.vault.status` (1.60) to detect initial readiness. To refresh after writes use event `atomd.vault.changed` (1.60); it is sent after the index committed, so queries already see the change. For immediate read-after-write use `atomd.vault.read` (1.60) by path. |
| `/api/asset/upload` | `atomd.vault.attach` (1.60) takes base64 bytes (or a file of the plugin's own folder) for the note named by `to`, creates a unique attachment, and returns its path/link/Markdown. Insert the Markdown separately. There is no equivalent for the shared kernel asset upload protocol. |
| `/api/file/getFile`, `/api/file/putFile`, `/api/file/renameFile`, `/api/file/readDir`, `/api/file/removeFile` | For visible vault files use `atomd.vault.read` (1.60) (`encoding: "base64"` for bytes), `atomd.vault.write` (1.60) / `atomd.vault.create` (1.60), `atomd.vault.rename` (1.26) and `atomd.vault.files` (1.60). For deletion `atomd.vault.delete` (1.2, folder support from 1.23) covers files and folders. There is no equivalent for arbitrary workspace paths or listing empty directories. |

### Query and insertion example

A query such as `select id, content, updated from blocks where type = 'd' order by updated desc limit 10`
becomes a query for saved notes. Atomd uses paths, filenames and epoch milliseconds
for these fields. Keep the result bounded and decide how to handle `ready: false`
before presenting or writing the result. Read the selection before an async query
if the edit must apply to that exact range, then use a versioned transaction.
For a cursor command, `editor.insert` targets the selection in the addressed note
when the host processes the call. A table is ordinary Markdown with a header,
separator and body. Use encoded note links and escape pipes in table cells.

```ts
const { rows, ready } = await host.call<{ rows: { path: string }[]; ready: boolean }>("atomd.vault.files", {
  where: { and: [{ field: "markdown", value: true }, { folder: "Work" }] },
  select: ["name", "mtime"],
  sort: { field: "mtime", desc: true },
  limit: 10,
});
if (ready && rows.length > 0) {
  await host.call("atomd.editor.insert", {
    path, text: rows.map(({ path: target }) => "- " + target).join("\n") + "\n",
  });
}
```

## Porting checklist

1. Inventory endpoints and event payloads. Replace DOM controls with spec
   elements or with a panel built from `nsh/base` and `"atomd/panel"`.
2. Choose a folder and link scheme for imported document and block IDs. Treat
   note paths, Markdown positions and live editor offsets as distinct types of data.
3. Move preferences into the manifest. Declare host capabilities and `minApi`,
   then test writes, index readiness and command/view activation with `fakeAtomd`.
4. Run `atomd plugin check`, `nsh check`, `nsh test` and `atomd plugin build`.

## Worked example: Latest Notes

The [Latest Notes port](porting-examples/latest-notes/README.md) rewrites
[KilluaYZ's MIT-licensed Recently Updated Documents List](https://github.com/KilluaYZ/siyuan-plugin-latest-notes/tree/dfa99a3fdccfd41bafe3150e8eeb1d72d31cdda5).

At runtime atomd grants settings access through the manifest. Standalone `nsh test`
enforces `nsh.json` without that extra grant. List `atomd.vault.files` and
`atomd.settings.get` explicitly for the fake host.

| SiYuan | Native atomd and API level |
| --- | --- |
| `protyleSlash` → active notebook → `listDocTree` → `getDocInfo` for each document | A command with `when: "noteOpen"` (1.9) queries the active vault's Markdown files with `atomd.vault.files` (1.60) projecting `name`/`mtime`, sorted newest first. |
| `openSetting()` with HTML and `loadData("menu-config")` | A numeric `contributes.settings` (1.1) row controls the row limit. Read it on each command via `atomd.settings.get` (1.1). |
| Kramdown ID references and `protyle.insert(md)` | Generate Markdown links from vault paths and insert the static table with `atomd.editor.insert` (1.1). On an unready index, use `atomd.ui.notify` (1.0) so the user can rerun after indexing. |
| `updateCards(options)` sorts the upstream flashcard queue by block ID | There is no equivalent for changing a host review queue. The native port covers the table insertion feature. |
