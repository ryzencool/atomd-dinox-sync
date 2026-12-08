// The host API of atomd's plugin API 1, made from atomd's own table:
// do not edit (atomd's `the_template_types_match_the_table` test
// rewrites it with ATOMD_BLESS=1).

import type { IconName } from "./atomd-icons";
export type { IconName } from "./atomd-icons";

export type HostParams = {
  api: number;
  /** The host's plugin API level as MAJOR.MINOR.
   * @since API 1.30
   */
  apiVersion?: string;
  /** Shared plugin translations from packaged i18n/<locale>.json files (API 1.31). */
  i18n?: Record<string, Record<string, string>>;
  /** The app language when the engine starts (API 1.23). */
  locale?: string;
  /** The app's look when the engine starts: light or dark, and the theme
   * chosen (`""` for atomd's own). `atomd.app.changed` tells when either
   * changes (API 1.23). Panels' token classes (`bg-background`,
   * `text-muted-foreground`) follow it by themselves.
   */
  theme?: { mode: "light" | "dark"; id: string };
  pluginId: string;
  vault: string;
};
export type NoteRef = { path: string; title: string };
export type NoteWithHash = NoteRef & { markdown: string; hash: string };
export type Note = NoteWithHash & { selection: string | null };
export type NoteInfo = NoteRef & { size: number; mtime: number };
export type Edit = { find: string; replace: string };
/** 0-based; `col` and `offset` count UTF-16 units, as JS strings do.
 * @since API 1.17
 */
export type Loc = { line: number; col: number; offset: number };
export type Pos = { start: Loc; end: Loc };
export type Link = { target: string; text: string | null; subpath?: string; line: number; original: string; position: Pos };
export type Metadata = {
  /** The YAML as typed JSON (`{}` when there is none); null when it doesn't parse. */
  frontmatter: Record<string, unknown> | null;
  /** Why the front matter didn't parse; only then. */
  frontmatterError?: string;
  /** Where the front matter is, `---` lines included.
   * @since API 1.17
   */
  frontmatterPosition: Pos | null;
  headings: { level: number; text: string; line: number; position: Pos }[];
  links: Link[];
  embeds: Link[];
  blocks: { id: string; line: number; position: Pos }[];
  tags: string[];
  /** Each `#tag` in the text.
   * @since API 1.17
   */
  inlineTags: { tag: string; position: Pos }[];
  tasks: { text: string; done: boolean; line: number; position: Pos }[];
  /** The top-level blocks.
   * @since API 1.17
   */
  sections: { type: "yaml" | "heading" | "paragraph" | "list" | "code" | "blockquote" | "callout" | "table" | "thematicBreak" | "math" | "html" | "footnoteDefinition" | "definition" | "other"; position: Pos }[];
  /** Every list item: `parent` the line of the item it is under, or minus its list's first line; `task` the character in its `[ ]`.
   * @since API 1.17
   */
  listItems: { parent: number; task?: string; position: Pos }[];
};
/** An item a plugin sets in one of its submenus.
 * @since API 1.18
 */
export type MenuItem = { id: string; title: string; icon?: string; checked?: boolean; disabled?: boolean };
export type PickItem = { id: string; label: string; detail?: string; icon?: IconName };
/** A speech model: `id` is what `model` takes (`<provider>/<model>`, `system/default`).
 * @since API 1.45
 */
export type VoiceModel = { id: string; name: string; provider: string; stt: boolean; tts: boolean; listen: boolean; local: boolean };
/** What was said; times in milliseconds when the model gives them.
 * @since API 1.45
 */
export type TranscriptSegment = { startMs?: number; endMs?: number; text: string };
export type Transcript = { text: string; lang?: string; durationMs?: number; segments: TranscriptSegment[] };
/** Why a microphone session (`session`) or speech (`id`) ended: `done` of itself, `stopped`, `cancelled`, `maxMs`, or `error`.
 * @since API 1.45
 */
export type VoiceEnded = { session?: number; id?: number; reason: "done" | "stopped" | "cancelled" | "maxMs" | "error"; text?: string; error?: { code: string; message: string } };
export type Selection = {
  path: string; from: number; to: number; empty: boolean; text: string; markdown: string;
  marks: string[]; block: string; inTable: boolean; cells: boolean; size: number;
  /** The note's version: its edits since it opened, for `editor.decorate`.
   * @since API 1.16
   */
  version: number;
};
export type Leaf = { leaf: string; view: string; title: string; visible: boolean; focused: boolean };
export type SuggestItem = { label: string; detail?: string; icon?: string; insert?: string; id?: string };
export type GraphPage = {
  edges: { from: string; to: string; count: number }[];
  unresolved: { from: string; name: string; count: number }[];
  next: string | null;
  ready: boolean;
};
export type ResolvedLink = { path: string | null; subpath?: string; line?: number };
export type FileStat = { path: string; isFile: boolean; isFolder: boolean; size: number; mtime: number; ctime: number };
/** A card in a margin (`atomd.editor.setMargin`): anchored to `from`..`to` (positions as `atomd.editor.textblocks` gives them; `to` omitted, a point). atomd draws its head (`title`, `meta` muted beside it: an author, a time, a pronunciation; `actions` as icon buttons, their presses `atomd.view.event`s with `card` and `path`, as its body's), a bar in `tone`, and `body`'s elements below; `collapsed` shows the head alone until the user opens it. A `title` or a `body` at least. */
export type MarginCard = {
  id: string; from: number; to?: number;
  title?: string; meta?: string; tone?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground";
  collapsed?: boolean; actions?: { id: string; icon: IconName; label?: string }[];
  body?: unknown[];
};
/** A whiteboard's node, as JSON Canvas writes it: `type` is `text` (`text`), `file` (`file`, `subpath`), `link` (`url`) or `group` (`label`, `background`); `color` `"1"`..`"6"` or `#rrggbb`. Fields of its own are kept.
 * @since API 1.42
 */
export type CanvasNode = {
  id: string; type: string; x: number; y: number; width: number; height: number;
  color?: string; text?: string; file?: string; subpath?: string; url?: string; label?: string;
  [key: string]: unknown;
};
/** A whiteboard's edge: sides `top` | `right` | `bottom` | `left`, ends `none` | `arrow`. */
export type CanvasEdge = {
  id: string; fromNode: string; toNode: string;
  fromSide?: string; toSide?: string; fromEnd?: string; toEnd?: string; color?: string; label?: string;
  [key: string]: unknown;
};
/** One change of `atomd.canvas.apply`, all of them made or none. A new node or edge gets a new id unless it names one; `set` puts fields in (`null` takes one out), `remove` takes them out; a node's edges go with it. */
export type CanvasOp =
  | { op: "addNode"; node: Omit<CanvasNode, "id"> & { id?: string } }
  | { op: "addEdge"; edge: Omit<CanvasEdge, "id"> & { id?: string } }
  | { op: "updateNode"; id: string; set?: Partial<CanvasNode>; remove?: string[] }
  | { op: "updateEdge"; id: string; set?: Partial<CanvasEdge>; remove?: string[] }
  | { op: "removeNode"; id: string }
  | { op: "removeEdge"; id: string };
export type ViewHeader = {
  /** The tab's place, left to right: each with an `id` is pressable. At most 6. */
  crumbs?: { id?: string; label: string }[];
  /** A short line in the middle (what it is doing). */
  status?: string;
  /** Buttons on the right, drawn as atomd's: at most 8. */
  actions?: { id: string; icon: IconName; label?: string; tooltip?: string; active?: boolean; disabled?: boolean }[];
};
export type WorkspaceLeaf = { view: string; title: string | null; role: "document" | "companion"; pinned: boolean; fixed: boolean; shown: boolean; path?: string };
export type WorkspaceState = {
  rev: number;
  /** NSH's `DockAreaState`: the center and the docks, each tab by its leaf id. */
  layout: unknown;
  leaves: Record<string, WorkspaceLeaf>;
  focus: string | null;
  lastNote: string | null;
  /** The document tab focused last, atomd's or a plugin's view of role `document`. */
  lastDocument: string | null;
  /** The tab each group shows: the main area's and the open docks'. */
  visible: string[];
  presentation: string;
};
/** What a tab says it shows (16 KiB as JSON at most). `selection.text` is plain text for an agent; `data` is for plugins that know the view. */
export type ViewContext = {
  title?: string;
  file?: string;
  selection?: { kind: string; label: string; text?: string; truncated?: boolean; from?: number; to?: number };
  data?: unknown;
  [key: string]: unknown;
};
export type ContextLeaf = { leaf: string; view: string; role: "document" | "companion"; title: string | null; file?: string };
export type WorkspaceContext = {
  focus: ContextLeaf | null;
  /** The current document (`lastDocument`), with its context. */
  document: (ContextLeaf & { context: ViewContext | null }) | null;
  /** The tab each group shows, with its context. */
  visible: (ContextLeaf & { context: ViewContext | null })[];
  open: ContextLeaf[];
};
/** What an agent did to a chat (`docs/chat.md`, 11): upserts keyed by the agent's ids; fields left out stay, `null` clears. */
export type AgentUpdate =
  | { type: "message"; id: string; role?: "assistant" | "user"; /** On a `user` message: the host's `messageId` it answers to. */ of?: string; content?: unknown[] | null; append?: { text?: string; thinking?: string }; model?: string | null; usage?: unknown }
  | { type: "tool"; id: string; name?: string | null; title?: string | null; kind?: string | null; status?: "pending" | "in_progress" | "completed" | "failed" | "cancelled" | null; input?: unknown; output?: string | null; append?: string }
  | { type: "plan"; entries: { content: string; status: "pending" | "in_progress" | "completed" | "cancelled"; priority?: "high" | "medium" | "low" }[] }
  | { type: "usage"; used?: number | null; size?: number | null; cost?: { amount: number; currency: string } | null }
  | { type: "info"; title?: string | null }
  | { type: "state"; state: "running" | "idle" | "requires_action" | "unknown"; stopReason?: "end_turn" | "max_tokens" | "max_turn_requests" | "refusal" | "cancelled" | "error" | string; error?: string };
/** A theme color a mark may use. */
export type MarkColor = "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground";
/** A mark over `from`..`to`, or (`line`) on the line holding `from`. */
export type EditorMark =
  | { from: number; to: number; line?: false; style: { color?: MarkColor; background?: MarkColor; underline?: "solid" | "wavy" | "dotted" | "dashed"; underlineColor?: MarkColor; strike?: boolean; bold?: boolean; italic?: boolean; faded?: boolean } }
  | { from: number; line: true; style: { background?: MarkColor; border?: MarkColor; faded?: boolean } };
/** Where `addPanel` and `movePanel` put a leaf: beside one (in its group at `index`, or split off on `side`), or in a dock. */
export type WorkspaceTarget = { beside: string; side?: "left" | "right" | "top" | "bottom"; index?: number } | { dock: "left" | "right" | "bottom" };
export type WorkspaceOp =
  | { op: "addPanel"; view: string; state?: unknown; target?: WorkspaceTarget; focus?: boolean }
  | { op: "closePanel"; leaf: string }
  | { op: "movePanel"; leaf: string; target: WorkspaceTarget; focus?: boolean }
  | { op: "selectPanel"; leaf: string }
  | { op: "setPinned"; leaf: string; pinned: boolean }
  | { op: "setDockOpen"; placement: "left" | "right" | "bottom"; open: boolean }
  | { op: "setDockSize"; placement: "left" | "right" | "bottom"; size: number }
  | { op: "setLayout"; layout: unknown; leaves?: Record<string, { view: string; state?: unknown }> };
/** Where `storage` keeps a plugin's data: `device` (this
 * device only, the default) or `vault` (syncs with the vault).
 * @since API 1.21
 */
export type StorageScope = "device" | "vault";
/** A command `commands.run` can run: atomd's own
 * (`atomd:new-note`) or an on plugin's (`<plugin>:<command>`).
 * `available`: its `when` holds now.
 * @since API 1.29
 */
export type CommandInfo = { id: string; title: string; plugin: string | null; available: boolean };
/** The declared plugin and the methods and topics it offers.
 * @since API 1.22
 */
export type PluginInfo = { id: string; installed: boolean; on: boolean; name?: string; version?: string; methods?: string[]; events?: string[] };
/** A condition of `metadata.query`. A `tag` counts the tags
 * under it (`a` counts `a/b`); a `folder` its subfolders.
 * @since API 1.20
 */
export type QueryCondition<F extends string = NoteQueryField> =
  | { and: QueryCondition<F>[] }
  | { or: QueryCondition<F>[] }
  | { not: QueryCondition<F> }
  | { tag: string }
  | ("noteTag" extends F ? { noteTag: string } : never)
  | { folder: string }
  | {
      field: F;
      op?: "eq" | "ne" | "in" | "contains" | "exists" | "lt" | "lte" | "gt" | "gte" | "startsWith";
      value?: unknown;
    };
export type NoteQueryField = "path" | "name" | "folder" | "mtime" | "size" | "tag" | `frontmatter.${string}`;
export type TaskQueryField = "path" | "name" | "folder" | "line" | "text" | "status" | "completed"
  | "checked" | "depth" | "parent" | "due" | "scheduled" | "start" | "done" | "created" | "cancelled"
  | "priority" | "recurrence" | "tag" | "noteTag" | `fields.${string}` | `note.frontmatter.${string}`;
export type QuerySort<F extends string> = F | { field: F; desc?: boolean; order?: "asc" | "desc" };
export type NotesQuery = {
  rows?: "notes";
  where?: QueryCondition;
  select?: (NoteQueryField | "tags" | "frontmatter")[];
  sort?: QuerySort<string> | QuerySort<string>[];
  limit?: number;
  offset?: number;
};
export type TasksQuery = {
  rows: "tasks";
  where?: QueryCondition<TaskQueryField>;
  select?: (TaskQueryField | "tags" | "noteTags" | "fields" | "note.frontmatter")[];
  sort?: QuerySort<TaskQueryField> | QuerySort<TaskQueryField>[];
  limit?: number;
  offset?: number;
};
export type MetadataQuery = NotesQuery | TasksQuery;
/** A task from the vault index. Only path is present in every projection.
 * @since API 1.28
 */
export type Task = {
  path: string;
  name?: string;
  folder?: string;
  line?: number;
  text?: string;
  status?: string;
  completed?: boolean;
  checked?: boolean;
  depth?: number;
  parent?: number | null;
  due?: string | null;
  scheduled?: string | null;
  start?: string | null;
  done?: string | null;
  created?: string | null;
  cancelled?: string | null;
  priority?: "highest" | "high" | "medium" | "low" | "lowest" | "none";
  recurrence?: string | null;
  tags?: string[];
  noteTags?: string[];
  fields?: Record<string, string>;
  note?: { frontmatter: Record<string, unknown> };
};
export type SetTask = {
  path: string; line: number; status?: string; text?: string; expect?: string; doneDate?: boolean;
};
export type QueryRow = {
  path: string;
  name?: string;
  folder?: string;
  mtime?: number;
  size?: number;
  tags?: string[];
  frontmatter?: Record<string, unknown>;
};
export type FilesPage = {
  files: { path: string; size: number; mtime: number; note: boolean }[];
  next: string | null;
  ready: boolean;
};

/** Calls (`host.call(name, data)`), answered. */
export interface HostCalls {
  /** Reads the open note.
   * @since API 1.26
   */
  "atomd.note.read": { data: void; result: Note | null };
  /** Edits the open note (undoable).
   * @since API 1.0
   */
  "atomd.note.applyEdits": { data: { path: string; edits: Edit[] }; result: null };
  /** Shows its views.
   * @since API 1.0
   */
  "atomd.ui.render": { data: { view?: string; leaf?: string; content: unknown }; result: null };
  /** Shows notices.
   * @since API 1.0
   */
  "atomd.ui.notify": { data: { message: string }; result: null };
  /** Lists your notes.
   * @since API 1.1
   */
  "atomd.vault.list": { data: { folder?: string }; result: NoteInfo[] };
  /** Reads any note.
   * @since API 1.26
   */
  "atomd.vault.read": { data: { path: string }; result: NoteWithHash };
  /** Creates notes.
   * @since API 1.1
   */
  "atomd.vault.create": { data: { path: string; markdown?: string }; result: { path: string } };
  /** Edits any note.
   * @since API 1.26
   */
  "atomd.vault.modify": { data: { path: string; ifHash?: string } & ({ text: string; edits?: never } | { edits: Edit[]; text?: never }); result: { hash: string } };
  /** Renames files and folders.
   * @since API 1.26
   */
  "atomd.vault.rename": { data: { from: string; to: string }; result: { path: string; updated: string[] | number } };
  /** Reads note properties, links and tags.
   * @since API 1.1
   */
  "atomd.metadata.get": { data: { path: string }; result: Metadata };
  /** Finds notes that link to a note.
   * @since API 1.1
   */
  "atomd.metadata.backlinks": { data: { path: string }; result: NoteRef[] };
  /** Inserts text at the cursor.
   * @since API 1.1
   */
  "atomd.editor.insert": { data: { path: string; text: string }; result: null };
  /** Opens notes.
   * @since API 1.1
   */
  "atomd.workspace.open": { data: { path: string; line?: number; heading?: string }; result: null };
  /** Reads its settings.
   * @since API 1.1
   */
  "atomd.settings.get": { data: void; result: Record<string, unknown> };
  /** Changes its settings.
   * @since API 1.1
   */
  "atomd.settings.set": { data: { key: string; value: unknown }; result: null };
  /** Asks you for text.
   * @since API 1.1
   */
  "atomd.ui.prompt": { data: { title: string; placeholder?: string; value?: string; multiline?: boolean; confirmLabel?: string }; result: string | null };
  /** Asks you to confirm.
   * @since API 1.1
   */
  "atomd.ui.confirm": { data: { title: string; message?: string; confirmLabel?: string; danger?: boolean }; result: boolean };
  /** Shows a list to pick from.
   * @since API 1.1
   */
  "atomd.ui.pick": { data: { title?: string; placeholder?: string; items: PickItem[] }; result: string | null };
  /** Deletes notes.
   * @since API 1.2
   */
  "atomd.vault.delete": { data: { path: string }; result: null };
  /** Replaces the selected text.
   * @since API 1.2
   */
  "atomd.editor.replaceSelection": { data: { path: string; text: string }; result: null };
  /** Reads the selection.
   * @since API 1.3
   */
  "atomd.editor.selection": { data: { path: string }; result: Selection };
  /** Runs editor commands.
   * @since API 1.3
   */
  "atomd.editor.exec": { data: { path: string; command: string; args?: unknown }; result: boolean };
  /** Replaces text in the open note.
   * @since API 1.3
   */
  "atomd.editor.replaceRange": { data: { path: string; from: number; to: number; text: string }; result: null };
  /** Opens its views in tabs.
   * @since API 1.5
   */
  "atomd.workspace.openView": { data: { view: string; state?: unknown; focus?: boolean; placement?: "tab" | "split" | "left" | "right" | "bottom" }; result: { leaf: string } };
  /** Closes its tabs.
   * @since API 1.5
   */
  "atomd.workspace.closeView": { data: { leaf: string }; result: null };
  /** Lists its tabs.
   * @since API 1.5
   */
  "atomd.workspace.leaves": { data: void; result: Leaf[] };
  /** Talks between its panels and itself.
   * @since API 1.11
   */
  "atomd.panel.post": { data: { data: unknown; view?: string; leaf?: string }; result: null };
  /** Keeps its tabs' state.
   * @since API 1.5
   */
  "atomd.view.setState": { data: { leaf: string; state: unknown }; result: null };
  /** Names its tabs.
   * @since API 1.39
   */
  "atomd.view.setHeader": { data: { leaf: string; header: ViewHeader | null }; result: null };
  /** Names its tabs.
   * @since API 1.5
   */
  "atomd.view.setTitle": { data: { leaf: string; title?: string; icon?: string }; result: null };
  /** Moves the cursor.
   * @since API 1.6
   */
  "atomd.editor.setSelection": { data: { path: string; from: number; to?: number; scroll?: boolean; focus?: boolean }; result: { from: number; to: number } };
  /** Suggests as you type.
   * @since API 1.6
   */
  "atomd.suggest.items": { data: { seq: number; items: SuggestItem[] }; result: null };
  /** Reads the vault's link graph.
   * @since API 1.7
   */
  "atomd.metadata.graph": { data: { after?: string; limit?: number }; result: GraphPage };
  /** Finds where links lead.
   * @since API 1.7
   */
  "atomd.metadata.resolve": { data: { from: string; links: string[] }; result: { links: ResolvedLink[]; ready: boolean } };
  /** Shows its commands only where they apply.
   * @since API 1.9
   */
  "atomd.context.set": { data: { key: string; value: unknown }; result: null };
  /** Reads any file.
   * @since API 1.9
   */
  "atomd.vault.readBinary": { data: { path: string; encoding?: "base64" | "utf8" }; result: { path: string; size: number; data?: string; text?: string } };
  /** Writes files other than notes.
   * @since API 1.9
   */
  "atomd.vault.writeBinary": { data: { path: string; data?: string; text?: string; from?: string; overwrite?: boolean }; result: { path: string; size: number } };
  /** Reads file sizes and dates.
   * @since API 1.9
   */
  "atomd.vault.stat": { data: { path: string }; result: FileStat | null };
  /** Lists all files.
   * @since API 1.9
   */
  "atomd.vault.files": { data: { folder?: string; extensions?: string[]; after?: string; limit?: number }; result: FilesPage };
  /** Sees your tabs and splits.
   * @since API 1.15
   */
  "atomd.workspace.get": { data: void; result: WorkspaceState };
  /** Can rearrange and close your tabs.
   * @since API 1.15
   */
  "atomd.workspace.apply": { data: { rev: number; ops: WorkspaceOp[] }; result: { rev: number; leaves: string[] } };
  /** Reads your open notes.
   * @since API 1.16
   */
  "atomd.editor.textblocks": { data: { path: string }; result: { version: number; blocks: { from: number; type: string; text: string }[] } };
  /** Shows cards beside your open notes.
   * @since API 1.40
   */
  "atomd.editor.setMargin": { data: { path: string; margin: string; version: number; cards: MarginCard[] }; result: null };
  /** Marks text in your open notes.
   * @since API 1.16
   */
  "atomd.editor.decorate": { data: { path: string; set?: string; version: number; marks: EditorMark[] }; result: null };
  /** Counts the vault's tags.
   * @since API 1.17
   */
  "atomd.metadata.tags": { data: { prefix?: string } | void; result: { tag: string; count: number }[] };
  /** Changes note properties.
   * @since API 1.17
   */
  "atomd.metadata.setFrontmatter": { data: { path: string; set?: Record<string, unknown>; remove?: string[] }; result: null };
  /** Shows dialogs of its own.
   * @since API 1.18
   */
  "atomd.ui.modal": { data: { id: string; title: string; body?: unknown[]; view?: string; data?: unknown; size?: "small" | "medium" | "large" | "full"; width?: number; height?: number; buttons?: { id: string; label: string; variant?: "primary" | "danger" }[] }; result: { button: string | null; values: Record<string, unknown>; value?: unknown } | null };
  /** Fills its submenus.
   * @since API 1.18
   */
  "atomd.ui.setMenu": { data: { submenu: string; items: MenuItem[] | null }; result: null };
  /** Closes its dialogs.
   * @since API 1.18
   */
  "atomd.ui.closeModal": { data: { id: string; button?: string; value?: unknown }; result: null };
  /** Reads note properties, links and tags.
   * @since API 1.20
   */
  "atomd.metadata.query": { data: MetadataQuery; result: { rows: (QueryRow & Task)[]; total: number; ready: boolean } };
  /** Reads note properties, links and tags.
   * @since API 1.20
   */
  "atomd.metadata.status": { data: void; result: { ready: boolean; notes: number } };
  /** Keeps data of its own.
   * @since API 1.21
   */
  "atomd.storage.get": { data: { key: string; scope?: StorageScope }; result: unknown };
  /** Keeps data of its own.
   * @since API 1.21
   */
  "atomd.storage.set": { data: { key: string; value: unknown; scope?: StorageScope }; result: null };
  /** Keeps data of its own.
   * @since API 1.21
   */
  "atomd.storage.delete": { data: { key: string; scope?: StorageScope }; result: null };
  /** Keeps data of its own.
   * @since API 1.21
   */
  "atomd.storage.list": { data: { prefix?: string; after?: string; limit?: number; values?: boolean; scope?: StorageScope }; result: { entries: { key: string; value?: unknown }[]; next: string | null } };
  /** Keeps data of its own.
   * @since API 1.21
   */
  "atomd.storage.batch": { data: { ops: ({ op: "set"; key: string; value: unknown } | { op: "delete"; key: string })[]; scope?: StorageScope }; result: null };
  /** Keeps data of its own.
   * @since API 1.21
   */
  "atomd.storage.usage": { data: { scope?: StorageScope }; result: { bytes: number; limit: number } };
  /** Calls other plugins using exact call grants in capabilities.host.
   * @since API 1.22
   */
  "atomd.plugins.call": { data: { plugin: string; method: string; args?: unknown; timeout?: number }; result: unknown };
  /** Answers other plugins.
   * @since API 1.22
   */
  "atomd.plugins.reply": { data: { id: number; result?: unknown; error?: string | null }; result: null };
  /** Tells other plugins of its events.
   * @since API 1.22
   */
  "atomd.plugins.emit": { data: { topic: string; data?: unknown }; result: { heard: number } };
  /** Lists plugins named in exact call or listen grants in capabilities.host.
   * @since API 1.22
   */
  "atomd.plugins.list": { data: void; result: PluginInfo[] };
  /** Opens links in your browser.
   * @since API 1.23
   */
  "atomd.app.openUrl": { data: { url: string }; result: null };
  /** Creates folders.
   * @since API 1.23
   */
  "atomd.vault.createFolder": { data: { path: string }; result: { path: string } };
  /** Copies files.
   * @since API 1.23
   */
  "atomd.vault.copy": { data: { from: string; to: string }; result: { path: string; size: number } };
  /** Marks files in the sidebar.
   * @since API 1.23
   */
  "atomd.ui.decorateFiles": { data: { set?: string; files: Record<string, { icon?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; badge?: string; tooltip?: string }> | null }; result: null };
  /** Edits the open note.
   * @since API 1.24
   */
  "atomd.editor.transaction": { data: { path: string; version?: number; changes: { from: number; to?: number; text?: string }[]; selection?: { from: number; to?: number } }; result: { version: number } };
  /** Takes what you paste into notes.
   * @since API 1.24
   */
  "atomd.editor.paste": { data: { seq: number; text?: string | null; handled?: boolean }; result: null };
  /** Previews links.
   * @since API 1.24
   */
  "atomd.link.preview": { data: { seq: number; title?: string | null; body: unknown[] | null }; result: null };
  /** Edits notes as you save them.
   * @since API 1.24
   */
  "atomd.editor.willSave": { data: { seq: number }; result: null };
  /** Edits a task in a note.
   * @since API 1.28
   */
  "atomd.metadata.setTask": { data: SetTask; result: null };
  /** Sees atomd's and other plugins' commands.
   * @since API 1.29
   */
  "atomd.commands.list": { data: void; result: CommandInfo[] };
  /** Runs atomd's and other plugins' commands.
   * @since API 1.29
   */
  "atomd.commands.run": { data: { id: string }; result: boolean };
  /** Tells what its tabs show.
   * @since API 1.32
   */
  "atomd.view.setContext": { data: { leaf: string; context: ViewContext | null }; result: null };
  /** Moves its tabs between the main area and the docks.
   * @since API 1.32
   */
  "atomd.workspace.moveLeaf": { data: { leaf: string; placement: "tab" | "left" | "right" | "bottom" }; result: null };
  /** Answers chats.
   * @since API 1.33
   */
  "atomd.agent.update": { data: { chat: string; updates: AgentUpdate[] }; result: null };
  /** Asks you in chats.
   * @since API 1.33
   */
  "atomd.agent.ask": { data: { chat: string; title: string; description?: string; subject?: unknown; options: { id: string; name: string; kind: "allow_once" | "allow_always" | "reject_once" | "reject_always" }[] }; result: { outcome: "selected"; optionId: string } | { outcome: "cancelled" } };
  /** Answers chats.
   * @since API 1.33
   */
  "atomd.agent.setState": { data: { chat: string; state: unknown }; result: null };
  /** Offers agents.
   * @since API 1.33
   */
  "atomd.agent.register": { data: { id: string; title: string; icon?: string }; result: null };
  /** Offers agents.
   * @since API 1.33
   */
  "atomd.agent.unregister": { data: { id: string }; result: null };
  /** Sees what you are looking at: the current document, its selection and the tabs shown.
   * @since API 1.32
   */
  "atomd.workspace.context": { data: void; result: WorkspaceContext };
  /** Searches the text of your notes.
   * @since API 1.36
   */
  "atomd.search.fulltext": { data: { query: string; limit?: number; snippets?: boolean }; result: { hits: { path: string; title: string; score: number; snippet?: { text: string; marks: [number, number][] } }[]; ready: boolean; enabled: boolean } };
  /** Shows menus of its own.
   * @since API 1.38
   */
  "atomd.ui.menu": { data: { items: ({ id: string; label: string; icon?: string; checked?: boolean; disabled?: boolean; danger?: boolean } | { separator: true })[]; at?: { x: number; y: number } }; result: string | null };
  /** Downloads files into its own folder.
   * @since API 1.38
   */
  "atomd.files.download": { data: { url: string; to: string; sha256?: string; headers?: Record<string, string> }; result: { path: string; size: number; sha256: string } };
  /** Unpacks archives in its own folder.
   * @since API 1.38
   */
  "atomd.files.unzip": { data: { from: string; to: string; include?: string[] }; result: { files: string[]; bytes: number } };
  /** Keeps databases of its own.
   * @since API 1.38
   */
  "atomd.db.exec": { data: { sql: string; params?: unknown[]; db?: string }; result: { changes: number; lastId?: number } };
  /** Keeps databases of its own.
   * @since API 1.38
   */
  "atomd.db.query": { data: { sql: string; params?: unknown[]; db?: string; limit?: number }; result: { columns: string[]; rows: unknown[][]; more: boolean } };
  /** Keeps databases of its own.
   * @since API 1.38
   */
  "atomd.db.batch": { data: { sql: string; rows: unknown[][]; db?: string }; result: { changes: number } };
  /** Reads whiteboards.
   * @since API 1.42
   */
  "atomd.canvas.read": { data: { path: string }; result: { path: string; rev: string; nodes: CanvasNode[]; edges: CanvasEdge[] } };
  /** Edits whiteboards.
   * @since API 1.42
   */
  "atomd.canvas.apply": { data: { path: string; rev?: string; ops: CanvasOp[] }; result: { rev: string; ids: string[] } };
  /** Shows atomd's menus of your files.
   * @since API 1.43
   */
  "atomd.ui.fileMenu": { data: { path: string; inside?: boolean; at?: { x: number; y: number } }; result: null };
  /** Copies files you pick into its own folder.
   * @since API 1.44
   */
  "atomd.files.pick": { data: { to: string; title?: string; filters?: { name?: string; extensions: string[] }[]; multiple?: boolean }; result: { path: string; name: string; size: number }[] | null };
  /** Sees your speech models.
   * @since API 1.45
   */
  "atomd.voice.models": { data: void; result: VoiceModel[] };
  /** Turns audio into text with your AI providers.
   * @since API 1.45
   */
  "atomd.voice.transcribe": { data: { from?: string; path?: string; model?: string; lang?: string; timestamps?: boolean; prompt?: string }; result: Transcript };
  /** Reads text aloud with your AI providers.
   * @since API 1.45
   */
  "atomd.voice.speak": { data: { text: string; model?: string; voice?: string; rate?: number; format?: "mp3" | "wav" | "opus" | "aac" | "flac"; to?: string }; result: { id: number } | { path: string; size: number } };
  /** Reads text aloud with your AI providers.
   * @since API 1.45
   */
  "atomd.voice.stop": { data: { id: number }; result: null };
  /** Listens through your microphone.
   * @since API 1.45
   */
  "atomd.voice.listen.start": { data: { model?: string; lang?: string; partial?: boolean; maxMs?: number }; result: { session: number; model: string } };
  /** Listens through your microphone.
   * @since API 1.45
   */
  "atomd.voice.listen.stop": { data: { session: number }; result: Transcript };
  /** Listens through your microphone.
   * @since API 1.45
   */
  "atomd.voice.listen.cancel": { data: { session: number }; result: null };
  /** Adds attachments to notes.
   * @since API 1.9
   */
  "atomd.attachments.save": { data: { note: string; name: string; data?: string; from?: string; mime?: string }; result: { path: string; link: string; markdown: string } };
}

/** Posts (`host.post(name, data)`), without a result. */
export interface HostPosts {
  /** Shows its views.
   * @since API 1.0
   */
  "atomd.ui.render": Pick<HostCalls["atomd.ui.render"], "data">;
  /** Shows notices.
   * @since API 1.0
   */
  "atomd.ui.notify": Pick<HostCalls["atomd.ui.notify"], "data">;
  /** Shows a status bar item.
   * @since API 1.1
   */
  "atomd.ui.status": { data: { id?: string; text?: string | null; tooltip?: string; icon?: string } };
  /** Draws code blocks and file embeds in notes.
   * @since API 1.2
   */
  "atomd.ui.block": { data: { key: string; body: unknown[] } };
  /** Updates its toolbar buttons.
   * @since API 1.3
   */
  "atomd.ui.toolbar": { data: { item: string; icon?: string; title?: string; active?: boolean; disabled?: boolean; hidden?: boolean; open?: boolean } };
  /** Talks between its panels and itself.
   * @since API 1.11
   */
  "atomd.panel.post": Pick<HostCalls["atomd.panel.post"], "data">;
  /** Keeps its tabs' state.
   * @since API 1.5
   */
  "atomd.view.setState": Pick<HostCalls["atomd.view.setState"], "data">;
  /** Suggests as you type.
   * @since API 1.6
   */
  "atomd.suggest.items": Pick<HostCalls["atomd.suggest.items"], "data">;
  /** Marks your tabs.
   * @since API 1.15
   */
  "atomd.workspace.decorate": { data: { leaf: string; badge?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; icon?: string; tooltip?: string } };
  /** Answers other plugins.
   * @since API 1.22
   */
  "atomd.plugins.reply": Pick<HostCalls["atomd.plugins.reply"], "data">;
}
