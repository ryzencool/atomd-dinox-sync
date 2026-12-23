# Shared TypeScript types

```ts
// The host API of atomd's plugin API 1, made from atomd's own table:
// do not edit (atomd's `the_template_types_match_the_table` test
// rewrites it with ATOMD_BLESS=1).

import type { IconName } from "./icons";
export type { IconName } from "./icons";

export type HostParams = {
  api: number;
  /** The host's plugin API level as MAJOR.MINOR.
   * @since API 2.0
   */
  apiVersion?: string;
  /** Shared plugin translations from packaged i18n/<locale>.json files. */
  i18n?: Record<string, Record<string, string>>;
  /** The app language when the engine starts. */
  locale?: string;
  /** The app's look when the engine starts: light or dark, and the theme
   * chosen (`""` for atomd's own). `atomd.app.changed` tells when either
   * changes. Panels' token classes (`bg-background`,
   * `text-muted-foreground`) follow it by themselves.
   */
  theme?: { mode: "light" | "dark"; id: string };
  pluginId: string;
  vault: string;
};
/** The document open in the editor (`atomd.editor.read`): its text as
 * typed (unsaved edits included), its hash, and the selected text.
 * @since API 2.0
 */
export type OpenDocument = { path: string; text: string; hash: string; selection: string | null };
/** A file's content (`atomd.vault.read`): `text` (UTF-8), or `data`
 * (base64) with `encoding: "base64"`. `hash` is for `ifHash`.
 * @since API 2.0
 */
export type FileContent = { path: string; size: number; hash: string; text?: string; data?: string };
/** A PDF's marks (`atomd.pdf.readMarks`), in its annotations file's order;
 * `hash` is that file's, for `ifHash` (the empty file's when it has none).
 * @since API 2.0
 */
export type PdfMarks = { path: string; hash: string; marks: PdfMark[] };
/** A mark of a PDF's page. `place`: words (`text` the words as the page has
 * them), a region or a line drawn (`region`: [x1, y1, x2, y2] around it,
 * points, y up, as `#rect=` writes it). `kind`: how words are marked.
 * `color`: "" (the default yellow), "1"…"6" (red, orange, yellow, green,
 * cyan, purple) or a hex color (#rrggbb). `comment`: the words written on it, "" for
 * none. `link`: a wikilink target opening the PDF at it.
 * @since API 2.0
 */
export type PdfMark = {
  id: string; page: number; place: "words" | "region" | "ink"; kind: "highlight" | "underline";
  color: string; text: string | null; region: [number, number, number, number] | null; comment: string; link: string;
};
/** A Markdown file's blocks (`atomd.vault.readBlocks`), as atomd's block tree
 * has them, a page at a time: `next` for the following page, null after
 * the last. `hash` is the file's, as `vault.read` gives it.
 * @since API 2.0
 */
export type FileBlocks = { path: string; hash: string; blocks: FileBlock[]; next: string | null };
/** A block of a Markdown file. A list item is one block, the items nested in it its
 * children; the blocks after a heading are its children, up to the next
 * heading as high. `index`: its place among the file's blocks (document
 * order), which `parent` names. `headings`: the titles of the headings it
 * is under, outermost first. `text`: its own text as written, the items
 * nested in it left out. `from`, `to`: where that text is, in UTF-16 units
 * as JavaScript counts. `hash`: of `text`, the same text the same hash.
 * `id`: its `^id` or `id::`, when it has one.
 * @since API 2.0
 */
export type FileBlock = {
  index: number; kind: "heading" | "paragraph" | "item" | "code" | "quote" | "table" | "html" | "footnote";
  level?: number; parent: number | null; depth: number; headings: string[];
  text: string; line: number; from: number; to: number; hash: string; id?: string;
};
/** What `vault.create` and `vault.write` put in a file: text, bytes in
 * base64, or a file of the plugin's own folder.
 * @since API 2.0
 */
export type FileBody = { text: string; data?: never; from?: never } | { data: string; text?: never; from?: never } | { from: string; text?: never; data?: never };
/** One op of `vault.batch`: `create` a file (rejected when it exists) or
 * `write` one (with `ifHash`, rejected when it changed since read).
 * @since API 2.3
 */
export type VaultOp = ({ op: "create"; path: string } | { op: "write"; path: string; ifHash?: string }) & FileBody;
/** What one op of `vault.batch` did, or why it didn't.
 * @since API 2.3
 */
export type VaultOpResult = { path: string; size: number; hash: string; error?: never } | { path: string; error: string };
export type Edit = { find: string; replace: string };
/** 0-based; `col` and `offset` count UTF-16 units, as JS strings do.
 * @since API 2.0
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
   * @since API 2.0
   */
  frontmatterPosition: Pos | null;
  headings: { level: number; text: string; line: number; position: Pos }[];
  links: Link[];
  embeds: Link[];
  blocks: { id: string; line: number; position: Pos }[];
  tags: string[];
  /** Each `#tag` in the text.
   * @since API 2.0
   */
  inlineTags: { tag: string; position: Pos }[];
  tasks: { text: string; done: boolean; line: number; position: Pos }[];
  /** The top-level blocks.
   * @since API 2.0
   */
  sections: { type: "yaml" | "heading" | "paragraph" | "list" | "code" | "blockquote" | "callout" | "table" | "thematicBreak" | "math" | "html" | "footnoteDefinition" | "definition" | "other"; position: Pos }[];
  /** Every list item: `parent` the line of the item it is under, or minus its list's first line; `task` the character in its `[ ]`.
   * @since API 2.0
   */
  listItems: { parent: number; task?: string; position: Pos }[];
};
/** An item a plugin sets in one of its submenus.
 * @since API 2.0
 */
export type MenuItem = { id: string; title: string; icon?: string; checked?: boolean; disabled?: boolean };
export type PickItem = { id: string; label: string; detail?: string; icon?: IconName };
/** A speech model: `id` is what `model` takes (`<provider>/<model>`, `system/default`).
 * @since API 2.0
 */
export type VoiceModel = { id: string; name: string; provider: string; stt: boolean; tts: boolean; listen: boolean; local: boolean };
/** What was said; times in milliseconds when the model gives them.
 * @since API 2.0
 */
export type TranscriptSegment = { startMs?: number; endMs?: number; text: string };
export type Transcript = { text: string; lang?: string; durationMs?: number; segments: TranscriptSegment[] };
/** Why a microphone session or recording (`session`) or speech (`id`) ended: `done` of itself, `stopped`, `cancelled`, `maxMs`, or `error`; a recording's `audio`, where it was kept.
 * @since API 2.0
 */
export type VoiceEnded = { session?: number; id?: number; reason: "done" | "stopped" | "cancelled" | "maxMs" | "error"; text?: string; audio?: RecordedAudio; error?: { code: string; message: string } };
/** What a recording hears: the microphone, other apps' sound, or both mixed.
 * @since API 2.0
 */
export type RecordSource = "mic" | "system" | "both";
/** A recording's audio, a file of the plugin's folder.
 * @since API 2.0
 */
export type RecordedAudio = { path: string; size: number; durationMs: number };
/** A recording's transcript, and where its audio went.
 * @since API 2.0
 */
export type Recorded = Transcript & { audio?: RecordedAudio };
/** How a recording goes.
 * @since API 2.0
 */
export type RecordStatus = { session: number; state: "starting" | "recording" | "paused"; elapsedMs: number; level: number; pausedBy?: string | null };
/** Another app using audio now: taking `input` (a microphone) or playing `output`. `id` is its bundle id on macOS.
 * @since API 2.0
 */
export type AudioApp = { pid: number; id: string; name: string; input: boolean; output: boolean };
/** A model of Settings → AI that chats; `id` is "provider/model".
 * @since API 2.0
 */
export type AiModel = { id: string; name: string; provider: string; tools: boolean; vision: boolean; reasoning: boolean; context?: number };
/** One turn of a chat: its text, or its parts, text and images.
 * @since API 2.0
 */
export type ChatMessage = { role: "system" | "user" | "assistant"; content: string | ChatPart[] };
/** A piece of a turn: text, or an image for a model that sees (`vision`), only in a user turn: base64 `data` with its `mime`, or a file, `from` its own folder or `path` in the vault (with `atomd.vault.read`). 8 images a chat, 20 MB each.
 * @since API 2.0
 */
export type ChatPart = { type: "text"; text: string } | { type: "image"; data?: string; mime?: string; from?: string; path?: string };
/** A model of Settings → AI that makes vectors; `id` is "provider/model".
 * @since API 2.0
 */
export type EmbedModel = { id: string; name: string; provider: string };
/** The vectors, one for each text and in its order.
 * @since API 2.0
 */
export type Embedded = { vectors: number[][]; model: string; usage?: { input: number } };
/** A model's whole reply, and the tokens it took.
 * @since API 2.0
 */
export type ChatReply = { text: string; model: string; usage?: { input: number; output: number } };
export type Selection = {
  path: string; from: number; to: number; empty: boolean; text: string; markdown: string;
  marks: string[]; block: string; inTable: boolean; cells: boolean; size: number;
  /** The note's version: its edits since it opened, for `editor.decorate`.
   * @since API 2.0
   */
  version: number;
};
export type Leaf = { leaf: string; view: string; title: string; visible: boolean; focused: boolean };
export type SuggestItem = { label: string; detail?: string; icon?: string; insert?: string; id?: string };
/** `atomd.vault.queryLinks`: the links between files, grouped by the file they
 * lead to (`edges`) or, leading nowhere, by what they name (`unresolved`).
 * @since API 2.0
 */
export type LinksPage = {
  edges: { from: string; to: string; count: number }[];
  unresolved: { from: string; name: string; count: number }[];
  next: string | null;
  ready: boolean;
};
export type ResolvedLink = { path: string | null; subpath?: string; line?: number };
export type FileStat = { path: string; isFile: boolean; isFolder: boolean; size: number; mtime: number; created: number };
/** A card in a margin (`atomd.editor.setMargin`): anchored to `from`..`to` (positions as `atomd.editor.readTextBlocks` gives them; `to` omitted, a point). atomd draws its head (`title`, `meta` muted beside it: an author, a time, a pronunciation; `actions` as icon buttons, their presses `atomd.view.action`s with `card` and `path`, as its body's), a bar in `tone`, and `spec` below; `collapsed` shows the head alone until the user opens it. A `title` or a `spec` at least. */
export type MarginCard = {
  id: string; from: number; to?: number;
  title?: string; meta?: string; tone?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground";
  collapsed?: boolean; actions?: { id: string; icon: IconName; label?: string }[];
  spec?: UiSpec;
};
/** A whiteboard's node, as JSON Canvas writes it: `type` is `text` (`text`), `file` (`file`, `subpath`), `link` (`url`) or `group` (`label`, `background`); `color` `"1"`..`"6"` or `#rrggbb`. Fields of its own are kept.
 * @since API 2.0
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
/** A token's value in `atomd.app.setLook`; a `texture-*` takes a vault
 * picture as `{ image }`, or "none". */
export type LookValue = string | { image: string };

/** What atomd draws above a file's title (`atomd.editor.setHeader`):
 * pictures are vault paths. */
export type FileHeader = {
  cover?: { image: string; height?: number };
  /** A picture behind the file in its tab; the text sits on a card over it. */
  background?: { image: string };
  icon?: { emoji: string } | { image: string };
  actions?: { id: string; label: string; icon?: IconName }[];
};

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
  /** The files the user has selected, and where: vault-relative paths, a
   * folder as its folder; `null` until the user selects
   * (`atomd.workspace.selectedFilesChanged` tells it changing).
   * @since API 2.0
   */
  selectedFiles: SelectedFiles | null;
};
/** What an agent did to a chat (`docs/chat.md`, 11): upserts keyed by the agent's ids; fields left out stay, `null` clears. */
export type AgentUpdate =
  | { type: "message"; id: string; role?: "assistant" | "user" | "custom"; /** On a `user` message: the host's `messageId` it answers to. */ of?: string; /** On a `custom` message (API 2.1): the plugin that added it, and whether the chat shows it. */ plugin?: string; display?: boolean; content?: unknown[] | null; append?: { text?: string; thinking?: string }; model?: string | null; usage?: unknown }
  | { type: "tool"; id: string; name?: string | null; title?: string | null; kind?: string | null; status?: "pending" | "in_progress" | "completed" | "failed" | "cancelled" | null; input?: unknown; output?: string | null; append?: string; ui?: unknown }
  | { type: "plan"; entries: { content: string; status: "pending" | "in_progress" | "completed" | "cancelled"; priority?: "high" | "medium" | "low" }[] }
  | { type: "usage"; used?: number | null; size?: number | null; cost?: { amount: number; currency: string } | null }
  /** Tokens spent besides a reply (API 2.1): a summary (`compact`), a helper (`task`), a check (`check`). */
  | { type: "usage"; kind: string; model?: string | null; usage: { in: number; out: number } }
  /** What the next replies are made with (API 2.1): kept with the chat, shown on each reply. */
  | { type: "system"; prompt: string; tools?: unknown[] }
  | { type: "info"; title?: string | null }
  | { type: "state"; state: "running" | "idle" | "requires_action" | "unknown"; stopReason?: "end_turn" | "max_tokens" | "max_turn_requests" | "refusal" | "cancelled" | "error" | string; error?: string };
/** What a tool gives back (pi's `AgentToolResult`): what the model reads (`content`); its card shows `content`, and `ui` (a UI spec, docs/ui-specs.md) above it when given; `details` is kept for the plugin. `terminate`: stop after this batch of calls, when all of it says so. */
export type AgentToolResult = { content: string | { type: "text"; text: string }[]; details?: unknown; ui?: unknown; isError?: boolean; terminate?: boolean };
/** State a plugin kept with a chat (`atomd.agent.appendEntry`). */
export type AgentEntry = { customType: string; data: unknown; ts: string };
/** A model atomd's agent may use: `id` as `setModel` takes it; a plugin's (`plugin:…`) names its `plugin`. */
export type AgentModelInfo = { id: string; name: string; provider: string; reasoning: boolean; plugin?: string };
/** What a model's reply is made of as a plugin's provider streams it (`atomd.agent.updateTool` of a `provider` hook). */
export type AgentStreamPiece = { text: string } | { thinking: string } | { toolCall: { id: string; name: string } } | { toolArgs: { id: string; json: string } };
/** A change waiting for review (`atomd.review.list`): the note's `from..to` (positions as `atomd.editor.decorate` takes them, at `version`) replaced `old`; `source` is who proposed it (`agent:<chat>`, `plugin:<id>`). */
export type ReviewChange = { id: number; source: string; reason?: string; from: number; to: number; old: string; new: string };
/** A tool of atomd's agent: its own, or a plugin's (`plugin`). */
export type AgentToolInfo = { name: string; description: string; parameters: unknown; plugin?: string; writes?: boolean };
/** A piece of a message of atomd's agent. */
export type AgentBlock =
  | { type: "text"; text: string }
  | { type: "thinking"; text: string; sig?: string }
  | { type: "redacted"; data: string }
  | { type: "tool_call"; id: string; name: string; args: unknown; sig?: string }
  | { type: "image"; mime: string; data: string }
  | { type: "tool_result"; call: string; name: string; text: string; error?: boolean };
/** A message as atomd's agent sends it to the model. */
export type AgentMessage = { role: "system" | "user" | "assistant" | "tool"; content: AgentBlock[] };
/** `atomd.agent.hook` (docs/agent.md, Extensions): each hook's `data`, and what `atomd.agent.hook`'s `result` may be (`null`: no change). */
export type AgentHooks = {
  tool: { data: { toolCallId: string; name: string; args: Record<string, unknown> }; result: AgentToolResult };
  command: { data: { name: string; args: string }; result: null };
  input: { data: { text: string }; result: { action: "continue" } | { action: "transform"; text: string } | { action: "handled" } | null };
  before_agent_start: { data: { prompt: string; systemPrompt: string }; result: { systemPrompt?: string; message?: string | { content: string; display?: boolean } } | null };
  context: { data: { messages: AgentMessage[] }; result: { messages?: AgentMessage[] } | null };
  tool_call: { data: { toolCallId: string; toolName: string; input: Record<string, unknown> }; result: { block?: boolean; reason?: string; input?: Record<string, unknown> } | null };
  tool_result: { data: { toolCallId: string; toolName: string; input: Record<string, unknown>; content: string; isError: boolean; details?: unknown; ui?: unknown }; result: Partial<AgentToolResult> | null };
  session_before_compact: { data: { messages: AgentMessage[]; keep: number; tokensBefore: number; previousSummary: string | null; customInstructions: string | null }; result: { cancel: true } | { summary: string } | null };
  provider: { data: { provider: string; model: string; messages: AgentMessage[]; tools: { name: string; description: string; schema: unknown }[]; reasoning: "low" | "medium" | "high" | null; maxTokens: number | null }; result: { content?: AgentBlock[]; usage?: { input: number; output: number }; stop?: "end" | "length" | "tools" | "refused" } | string | null };
  mention_search: { data: { source: string; query: string }; result: MentionItem[] | null };
  mention_resolve: { data: { source: string; id: string }; result: MentionContent };
};
/** An item of a `contributes.mentions` source in the chat's `@` menu (20 at most). */
export type MentionItem = { id: string; label: string; detail?: string };
/** What a picked `@` item is, as the agent reads it: `text` (64 KB at most) and where it lives (`uri`). */
export type MentionContent = { title?: string; text?: string; uri?: string };
/** `atomd.agent.progress` (not answered): each moment's `data`. */
export type AgentEvents = {
  agent_start: {};
  agent_end: { stopReason: string; error?: string };
  turn_start: { turnIndex: number };
  turn_end: { turnIndex: number };
  message_end: { message: AgentMessage };
  tool_execution_start: { toolCallId: string; toolName: string; args: unknown };
  tool_execution_end: { toolCallId: string; toolName: string; result: string; isError: boolean };
  session_compact: { summary: string; tokensBefore: number; fromPlugin: string | null };
  model_select: { model: string; previous: string | null; source: "user" | "plugin" };
};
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
 * @since API 2.0
 */
export type StorageScope = "device" | "vault";
/** A command `commands.run` can run: atomd's own
 * (`atomd:new-note`) or an on plugin's (`<plugin>:<command>`).
 * `available`: its `when` holds now.
 * @since API 2.0
 */
export type CommandInfo = { id: string; title: string; plugin: string | null; available: boolean };
/** The declared plugin and the methods and topics it offers.
 * @since API 2.0
 */
export type PluginInfo = { id: string; installed: boolean; on: boolean; name?: string; version?: string; methods?: string[]; events?: string[] };
/** A condition of `vault.queryFiles` and `vault.queryTasks`. A `tag` counts the
 * tags under it (`a` counts `a/b`); a `folder` its subfolders.
 * @since API 2.0
 */
export type Condition<F extends string = FileField> =
  | { and: Condition<F>[] }
  | { or: Condition<F>[] }
  | { not: Condition<F> }
  | { tag: string }
  | { folder: string }
  | {
      field: F;
      op?: "eq" | "ne" | "in" | "contains" | "exists" | "lt" | "lte" | "gt" | "gte" | "startsWith";
      value?: unknown;
    };
/** A file's fields a query compares and sorts by.
 * @since API 2.0
 */
export type FileField = "path" | "name" | "basename" | "ext" | "folder" | "size" | "mtime" | "created" | "markdown" | "tag" | `frontmatter.${string}`;
/** A task's fields, and its file's (`file.*`).
 * @since API 2.0
 */
export type TaskField = "path" | "name" | "basename" | "folder" | "line" | "text" | "status" | "completed"
  | "checked" | "depth" | "parent" | "due" | "scheduled" | "start" | "done" | "created" | "cancelled"
  | "priority" | "recurrence" | "tag" | "file.tag" | `fields.${string}` | `file.frontmatter.${string}`;
export type Sort<F extends string> = F | { field: F; desc?: boolean };
/** How many of a file's tasks match `where` (all, without it), as the
 * row's `counts[as]`: `{ count: "tasks", as: "done", where: { field: "completed", value: true } }`.
 * @since API 2.0
 */
export type FileCount = { count: "tasks"; as: string; where?: Condition<TaskField> };
/** `atomd.vault.queryFiles`: the vault's files that match `where`, a page at a
 * time: `cursor` is the `next` of the page before (with the same `sort`).
 * `total` counts all that match (one more pass).
 * @since API 2.0
 */
export type FilesQuery = {
  where?: Condition;
  select?: (FileField | "tags" | "frontmatter" | "preview" | FileCount)[];
  sort?: Sort<FileField> | Sort<FileField>[];
  limit?: number;
  cursor?: string | null;
  total?: boolean;
};
/** `atomd.vault.queryTasks`: the tasks in the vault's Markdown files.
 * @since API 2.0
 */
export type TasksQuery = {
  where?: Condition<TaskField>;
  select?: (TaskField | "tags" | "file.tags" | "fields" | "file.frontmatter")[];
  sort?: Sort<TaskField> | Sort<TaskField>[];
  limit?: number;
  cursor?: string | null;
  total?: boolean;
};
/** A page of a query: its rows, the cursor of the next page (`null`: the
 * last), how many match in all (when asked), and whether the first index
 * is complete.
 * @since API 2.0
 */
/** A data table's row as a plugin reads it (`atomd.vault.queryRows`): `id`, the
 * primary field's text as `title`, the file it is (a note table's row is a
 * Markdown file), and its cells by field id: `row.cells[inputs.status]`.
 * @since API 2.0
 */
export type TableRow = { id: string; title: string; file?: string; cells: Record<string, unknown> };
/** A data table's field: `type` as `.table` files name it (`text`,
 * `single_select`, `date`…), a select's `options` by name.
 * @since API 2.0
 */
export type TableField = { id: string; name: string; type: string; options?: string[]; readOnly: boolean };
/** A page of a table's rows, its fields and how many rows matched.
 * @since API 2.0
 */
export type TableRows = { rows: TableRow[]; fields: TableField[]; total: number };
/** Which rows of a table (`path`; `table`, a file's other table by name or
 * id): a view's (by name), those whose cells hold `where`'s values (by
 * field id), in `sort`'s order, a page.
 * @since API 2.0
 */
export type RowsQuery = {
  path: string;
  table?: string;
  view?: string;
  where?: Record<string, unknown>;
  sort?: string | { field: string; desc?: boolean } | (string | { field: string; desc?: boolean })[];
  limit?: number;
  offset?: number;
};
export type Page<Row> = { rows: Row[]; next: string | null; total?: number; ready: boolean };
/** A file of `vault.queryFiles`. Only `path` is in every row; without
 * `select`, all its own facts are.
 * @since API 2.0
 */
export type FileRow = {
  path: string;
  /** With its extension: `Plan.md`. */
  name?: string;
  /** Without it: `Plan`. */
  basename?: string;
  /** Lowercase, without the dot; `""` for none. */
  ext?: string;
  /** `""` at the vault's root. */
  folder?: string;
  size?: number;
  mtime?: number;
  /** When it was made, ms since the epoch: a Markdown file's front
   * matter's `created` (or `created_at`, `date created`, `creation date`,
   * `date`), else its file's birth time. */
  created?: number;
  /** A Markdown file (`.md` or `.markdown`, any case). */
  markdown?: boolean;
  tags?: string[];
  frontmatter?: Record<string, unknown>;
  /** A Markdown file's opening blocks as plain text (at most 6, 400 characters). */
  preview?: PreviewBlock[];
  /** The counts `select` asked for, by name. */
  counts?: Record<string, number>;
};
/** A block of a file's `preview`: its words without Markdown.
 * @since API 2.0
 */
export type PreviewBlock =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph" | "quote" | "code"; text: string }
  | { kind: "item"; depth: number; text: string }
  | { kind: "task"; status: string; depth: number; text: string };
/** A task of `vault.queryTasks`. Only `path` is in every row.
 * @since API 2.0
 */
export type TaskRow = {
  path: string;
  name?: string;
  basename?: string;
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
  fields?: Record<string, string>;
  /** Its file's tags and front matter, when selected. */
  file?: { tags?: string[]; frontmatter?: Record<string, unknown> };
};
export type SetTask = {
  path: string; line: number; status?: string; text?: string; expect?: string; doneDate?: boolean;
  /** Lines of Markdown put before the task's line, and after its item. */
  above?: string[]; below?: string[];
  /** The `atomd.vault.taskChanged` it answers: its edit joins that change's undo step. */
  seq?: number;
};
/** A system notification (`atomd.notifications.show`, a schedule's `notify`).
 * @since API 2.0
 */
export type Notify = { title: string; body?: string; silent?: boolean };
/** When `atomd.schedules.set` wakes the plugin: one of `at` (once: a local
 * time "2027-01-01T09:00", an instant with Z or an offset, or ms), `cron`
 * (five fields, local time) or `every` (seconds, 60 at least).
 * @since API 2.0
 */
export type ScheduleSet = {
  id: string; at?: string | number; cron?: string; every?: number;
  notify?: Notify; data?: unknown; missed?: "once" | "skip";
};
/** A schedule as `atomd.schedules.list` gives it: `next` in ms, `null` when never again.
 * @since API 2.0
 */
export type Schedule = ScheduleSet & { missed: "once" | "skip"; next: number | null };
/** A schedule due (`atomd.schedules.due`): `at` when it was due, `late` when missed (atomd was closed).
 * @since API 2.0
 */
export type ScheduleDue = { id: string; at: number; late: boolean; data?: unknown };
/** A task whose status changed (`atomd.vault.taskChanged`, `contributes.taskChanged`).
 * @since API 2.0
 */
export type TaskChanged = {
  seq: number; path: string; line: number; from: string; to: string; text: string; markdown: string;
  by: "editor" | "atomd" | "plugin"; plugin?: string;
};
/** The files the user has selected (`atomd.workspace.getContext`'s
 * `selectedFiles`, `atomd.workspace.selectedFilesChanged`).
 * @since API 2.0
 */
export type SelectedFiles = { source: "sidebar"; paths: string[] };
/** One change of `atomd.vault.changed`: a file's, or (`folder`) a
 * folder's itself.
 * @since API 2.0
 */
export type VaultChange = { kind: "created" | "modified" | "deleted" | "renamed"; path: string; from?: string; folder?: true };
/** An expression a prop may be: `$state`, `$bindState`, `$item`, `$bindItem`, `$index`, `$cond` (with `$then`, `$else`), `$template`, `$computed` (with `args`) and the directives (docs/ui-specs.md). */
export type UiExpr = { [key: `$${string}`]: unknown };
/** A function `$computed` calls. */
export type UiFunction = "sum" | "average" | "min" | "max" | "sort" | "filter" | "find" | "pluck" | "unique" | "groupCount" | "slice" | "reverse" | "first" | "last" | "streak" | "includes" | "length" | "add" | "multiply" | "clamp" | "upper" | "lower" | "trim" | "split" | "keys" | "values" | "today" | "now" | "formatDate" | "addDays" | "weekday" | "daysBetween" | "isToday";
/** A step after an action went right (`onSuccess`) or wrong (`onError`; `"$error.message"` in a `set` is the error's). */
export type UiStep = { set: Record<string, unknown> } | { navigate: string } | UiAction;
/** What an event (or a `watch`) does: atomd changes the state, checks a form, opens, runs a command, goes to a screen, tells the plugin (`emit`), or runs a plugin's method that says `ui: true` (`<plugin>/<method>`). */
export type UiAction = {
  action: "setState" | "pushState" | "removeState" | "push" | "pop" | "moveItem" | "validateForm" | "focus" | "emit" | "open" | "command" | "navigate" | "back" | "playSound" | "setProperty" | "setTask" | "createFile" | "createPeriodicFile" | "appendToFile" | "setSection" | "addRow" | "updateRow" | "deleteRow" | "moveRow" | `${string}/${string}`;
  params?: Record<string, unknown>;
  confirm?: { title?: string; message: string; confirmLabel?: string; cancelLabel?: string; variant?: "danger" };
  onSuccess?: UiStep | UiStep[];
  onError?: UiStep | UiStep[];
  preventDefault?: boolean;
};
/** A check of a form control (`checks`). */
export type UiCheck = { type: "required" | "email" | "url" | "numeric" | "minLength" | "maxLength" | "min" | "max" | "pattern" | "matches" | "equalTo" | "lessThan" | "greaterThan" | "requiredIf"; args?: Record<string, unknown>; message?: string; enabled?: unknown };
/** The props of each type of atomd's catalog. */
export interface UiProps {
  /** children one under another */
  Column: { gap?: number | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a free box: its style says how it looks and lays out its children (a hero, a tile, a glass panel); pressed, `press` */
  Box: { style?: unknown | UiExpr; className?: string | UiExpr; };
  /** children side by side, centered across */
  Row: { gap?: number | UiExpr; justify?: "start" | "center" | "end" | "between" | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a screen at a device's size (a design); at the root, a board draws the file as that screen */
  Frame: { gap?: number | UiExpr; device?: "phone" | "phone-large" | "android" | "tablet" | "desktop" | "watch" | UiExpr; width?: number | UiExpr; height?: number | UiExpr; title?: string | UiExpr; padding?: number | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a bordered card */
  Card: { gap?: number | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a message bubble on the right */
  Bubble: { gap?: number | UiExpr; className?: string | UiExpr; };
  /** the box around a message input */
  Composer: { gap?: number | UiExpr; className?: string | UiExpr; };
  /** a paragraph of text */
  Text: { text: unknown | UiExpr; tone?: "muted" | "faint" | "danger" | "accent" | UiExpr; size?: "xs" | "sm" | "lg" | UiExpr; weight?: "medium" | "semibold" | UiExpr; mono?: boolean | UiExpr; strike?: boolean | UiExpr; center?: boolean | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** an icon */
  Icon: { name: string | UiExpr; size?: number | UiExpr; tone?: "muted" | "faint" | "danger" | "accent" | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a small label */
  Chip: { text: unknown | UiExpr; icon?: string | UiExpr; className?: string | UiExpr; };
  /** an activity line */
  Status: { text: unknown | UiExpr; className?: string | UiExpr; };
  /** what an empty view says */
  Empty: { icon?: string | UiExpr; title?: unknown | UiExpr; text?: unknown | UiExpr; className?: string | UiExpr; };
  /** a find and replace preview */
  Diff: { before?: unknown | UiExpr; after?: unknown | UiExpr; className?: string | UiExpr; };
  /** a line across */
  Divider: { className?: string | UiExpr; };
  /** a button */
  Button: { label: unknown | UiExpr; variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | UiExpr; icon?: string | UiExpr; disabled?: boolean | UiExpr; loading?: boolean | UiExpr; submits?: string | UiExpr; className?: string | UiExpr; };
  /** a button showing an icon */
  IconButton: { icon: string | UiExpr; label?: unknown | UiExpr; variant?: "round" | UiExpr; submits?: string | UiExpr; className?: string | UiExpr; };
  /** a text field; Return submits it. Unbound, it empties as its text goes out; bound, it keeps its text. `key` runs for each key typed in it: {key: "a" | "Enter" | "Backspace" | " " | …, value: its text after, count: keys so far} */
  Input: { label?: unknown | UiExpr; value?: string | UiExpr; type?: "text" | "email" | "password" | "number" | "tel" | "url" | UiExpr; checks?: UiCheck[] | UiExpr; validateOn?: "change" | "blur" | "submit" | UiExpr; placeholder?: unknown | UiExpr; multiline?: boolean | UiExpr; autofocus?: boolean | UiExpr; ghost?: boolean | UiExpr; className?: string | UiExpr; };
  /** Markdown, read only */
  Markdown: { text: unknown | UiExpr; sourcePath?: string | UiExpr; className?: string | UiExpr; };
  /** an image */
  Image: { src: string | UiExpr; alt?: unknown | UiExpr; width?: number | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a table; a cell is text, a number or { "element": id } */
  Table: { columns?: unknown[] | UiExpr; rows?: unknown[] | UiExpr; className?: string | UiExpr; };
  /** an interactive grid over a list of records: sorts by a header's press, searches, pages, selects rows, and edits cells in place (bind `data` so edits write back; `change` runs for each edit) */
  DataTable: { data: unknown[] | UiExpr; columns: unknown[] | UiExpr; rowKey?: string | UiExpr; sortable?: boolean | UiExpr; filterable?: boolean | UiExpr; pageSize?: number | UiExpr; selectable?: boolean | UiExpr; selection?: unknown[] | UiExpr; striped?: boolean | UiExpr; dense?: boolean | UiExpr; empty?: unknown | UiExpr; className?: string | UiExpr; };
  /** with `pressed`, a button that stays pressed (as a bold button); with `value`, a switch */
  Toggle: { label?: unknown | UiExpr; icon?: string | UiExpr; pressed?: boolean | UiExpr; value?: boolean | UiExpr; variant?: "default" | "outline" | UiExpr; className?: string | UiExpr; };
  /** a checkbox */
  Checkbox: { label?: unknown | UiExpr; checked?: boolean | UiExpr; value?: boolean | UiExpr; checks?: UiCheck[] | UiExpr; validateOn?: "change" | "blur" | "submit" | UiExpr; className?: string | UiExpr; };
  /** one of a list of options, picked from a menu */
  Select: { label?: unknown | UiExpr; options: unknown[] | UiExpr; value?: unknown | UiExpr; placeholder?: unknown | UiExpr; checks?: UiCheck[] | UiExpr; validateOn?: "change" | "blur" | "submit" | UiExpr; className?: string | UiExpr; };
  /** a number picked by dragging */
  Slider: { label?: unknown | UiExpr; min?: number | UiExpr; max?: number | UiExpr; step?: number | UiExpr; value?: number | UiExpr; className?: string | UiExpr; };
  /** a filled bar */
  Progress: { value: number | UiExpr; max?: number | UiExpr; label?: unknown | UiExpr; className?: string | UiExpr; };
  /** a chart drawn from data (its look's box keys style the box around it) */
  Chart: { title?: unknown | UiExpr; chart: unknown | UiExpr; height?: number | UiExpr; legend?: boolean | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a picture made of Shapes (its children, each a Shape): a scene of its own size, scaled to the width it is shown at; flat, or isometric (a room, a map, a board seen from above at an angle) */
  Drawing: { width?: number | UiExpr; height?: number | UiExpr; projection?: "flat" | "isometric" | UiExpr; origin?: unknown | UiExpr; background?: unknown | UiExpr; panZoom?: boolean | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** one shape of a Drawing (its parent is a Drawing, or a Shape of kind group); positions are the Drawing's points */
  Shape: { kind: unknown | UiExpr; x?: number | UiExpr; y?: number | UiExpr; z?: number | UiExpr; w?: number | UiExpr; h?: number | UiExpr; d?: unknown | UiExpr; r?: number | UiExpr; rx?: number | UiExpr; ry?: number | UiExpr; points?: unknown[] | UiExpr; text?: unknown | UiExpr; size?: number | UiExpr; weight?: number | UiExpr; align?: "start" | "center" | "end" | UiExpr; src?: string | UiExpr; fill?: unknown | UiExpr; stroke?: unknown | UiExpr; strokeWidth?: number | UiExpr; dash?: unknown[] | UiExpr; radius?: number | UiExpr; opacity?: number | UiExpr; rotate?: number | UiExpr; layer?: number | UiExpr; className?: string | UiExpr; };
  /** a 3D scene: solids on a ground under one light, seen by a camera a drag turns about its target (a model of a product, a room, a stack of data in 3D) */
  Scene3D: { objects: unknown[] | UiExpr; camera?: unknown | UiExpr; light?: unknown[] | UiExpr; ground?: boolean | UiExpr; grid?: boolean | UiExpr; background?: unknown | UiExpr; spin?: number | UiExpr; orbit?: boolean | UiExpr; width?: number | UiExpr; height?: number | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a short video played in place, made of clips on tracks: json-render's Remotion spec (an intro, a recap, an animated story of data) */
  Timeline: { composition: unknown | UiExpr; tracks?: unknown[] | UiExpr; clips: unknown[] | UiExpr; autoplay?: boolean | UiExpr; loop?: boolean | UiExpr; controls?: boolean | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** children down (vertical) or across (horizontal) */
  Stack: { direction?: "vertical" | "horizontal" | UiExpr; gap?: number | UiExpr; align?: "start" | "center" | "end" | "stretch" | UiExpr; justify?: "start" | "center" | "end" | "between" | "around" | UiExpr; wrap?: boolean | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** children in columns of equal width, row after row */
  Grid: { columns?: number | UiExpr; gap?: number | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** a line between things */
  Separator: { orientation?: "horizontal" | "vertical" | UiExpr; className?: string | UiExpr; };
  /** a title */
  Heading: { text: unknown | UiExpr; level?: "h1" | "h2" | "h3" | "h4" | UiExpr; style?: unknown | UiExpr; className?: string | UiExpr; };
  /** tabs over their panes: child i is tab i's pane */
  Tabs: { tabs: unknown[] | UiExpr; value?: unknown | UiExpr; defaultValue?: unknown | UiExpr; className?: string | UiExpr; };
  /** sections that open and close: item i's content is its text, or child i */
  Accordion: { items: unknown[] | UiExpr; type?: "single" | "multiple" | UiExpr; className?: string | UiExpr; };
  /** a title that shows and hides its children */
  Collapsible: { title: unknown | UiExpr; open?: boolean | UiExpr; defaultOpen?: boolean | UiExpr; className?: string | UiExpr; };
  /** a dialog over the page while open; its children inside, its `footer` slot at the bottom */
  Dialog: { title?: unknown | UiExpr; description?: unknown | UiExpr; open?: boolean | UiExpr; openPath?: string | UiExpr; width?: number | UiExpr; className?: string | UiExpr; };
  /** a panel sliding in from an edge while open; its children inside, its `footer` slot at the bottom */
  Drawer: { title?: unknown | UiExpr; description?: unknown | UiExpr; open?: boolean | UiExpr; openPath?: string | UiExpr; side?: "bottom" | "right" | "left" | "top" | UiExpr; className?: string | UiExpr; };
  /** its children one at a time, with arrows and dots */
  Carousel: { index?: number | UiExpr; loop?: boolean | UiExpr; className?: string | UiExpr; };
  /** a person's picture, else their initials */
  Avatar: { src?: string | UiExpr; name?: unknown | UiExpr; size?: number | UiExpr; className?: string | UiExpr; };
  /** a small status label */
  Badge: { text: unknown | UiExpr; variant?: "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | UiExpr; className?: string | UiExpr; };
  /** a callout: a title and a message */
  Alert: { title?: unknown | UiExpr; message?: unknown | UiExpr; type?: "info" | "success" | "warning" | "error" | UiExpr; className?: string | UiExpr; };
  /** a grey shape where something is loading */
  Skeleton: { width?: unknown | UiExpr; height?: number | UiExpr; rounded?: boolean | UiExpr; className?: string | UiExpr; };
  /** something is going on */
  Spinner: { size?: "sm" | "md" | "lg" | UiExpr; label?: unknown | UiExpr; className?: string | UiExpr; };
  /** its children (or `text`) with `content` shown on hover */
  Tooltip: { content: unknown | UiExpr; text?: unknown | UiExpr; className?: string | UiExpr; };
  /** a button (`trigger`) opening a card with its children (or `content`) */
  Popover: { trigger: unknown | UiExpr; content?: unknown | UiExpr; open?: boolean | UiExpr; className?: string | UiExpr; };
  /** a text field of several lines; `key` runs for each key typed in it, as an Input's */
  Textarea: { label?: unknown | UiExpr; value?: string | UiExpr; placeholder?: unknown | UiExpr; rows?: number | UiExpr; checks?: UiCheck[] | UiExpr; validateOn?: "change" | "blur" | "submit" | UiExpr; autofocus?: boolean | UiExpr; ghost?: boolean | UiExpr; className?: string | UiExpr; };
  /** one of a few options, one under another */
  Radio: { label?: unknown | UiExpr; options: unknown[] | UiExpr; value?: unknown | UiExpr; checks?: UiCheck[] | UiExpr; validateOn?: "change" | "blur" | "submit" | UiExpr; className?: string | UiExpr; };
  /** on or off */
  Switch: { label?: unknown | UiExpr; checked?: boolean | UiExpr; checks?: UiCheck[] | UiExpr; validateOn?: "change" | "blur" | "submit" | UiExpr; className?: string | UiExpr; };
  /** underlined text that opens `href` (a note, a file or an address); `press` runs first, and `preventDefault` keeps it from opening */
  Link: { label: unknown | UiExpr; href?: string | UiExpr; className?: string | UiExpr; };
  /** a button opening a menu; picking an item sets `value` and fires `select` */
  DropdownMenu: { label: unknown | UiExpr; items: unknown[] | UiExpr; value?: unknown | UiExpr; className?: string | UiExpr; };
  /** buttons that stay pressed: one (single) or any (multiple) */
  ToggleGroup: { items: unknown[] | UiExpr; type?: "single" | "multiple" | UiExpr; value?: unknown | UiExpr; className?: string | UiExpr; };
  /** buttons joined in a row; the one pressed is `selected` */
  ButtonGroup: { buttons: unknown[] | UiExpr; selected?: unknown | UiExpr; className?: string | UiExpr; };
  /** page numbers with previous and next */
  Pagination: { totalPages: number | UiExpr; page?: number | UiExpr; className?: string | UiExpr; };
  /** one of a few options side by side, in a track */
  Segmented: { options: unknown[] | UiExpr; value?: unknown | UiExpr; className?: string | UiExpr; };
  /** a color picked from swatches */
  ColorPicker: { label?: unknown | UiExpr; value?: string | UiExpr; colors?: unknown[] | UiExpr; className?: string | UiExpr; };
  /** a day picked from a month's calendar: a button showing it, opening the calendar (previous and next month, Today, Clear) */
  DatePicker: { label?: unknown | UiExpr; value?: string | UiExpr; min?: string | UiExpr; max?: string | UiExpr; placeholder?: unknown | UiExpr; format?: string | UiExpr; highlight?: unknown[] | UiExpr; checks?: UiCheck[] | UiExpr; validateOn?: "change" | "blur" | "submit" | UiExpr; className?: string | UiExpr; };
}
/** The events of each type that sends some, and the value each carries (`press` none). */
export interface UiEvents {
  Box: { press: null; };
  Button: { press: null; };
  IconButton: { press: null; };
  Input: { submit: string; change: string; blur: string; key: null; };
  DataTable: { change: unknown; rowPress: null; select: unknown; };
  Toggle: { change: boolean; };
  Checkbox: { change: boolean; };
  Select: { change: unknown; };
  Slider: { change: number; };
  Shape: { press: null; };
  Tabs: { change: unknown; };
  Collapsible: { change: boolean; };
  Dialog: { close: null; };
  Drawer: { close: null; };
  Carousel: { change: number; };
  Textarea: { change: string; blur: string; key: null; };
  Radio: { change: unknown; };
  Switch: { change: boolean; };
  Link: { press: null; };
  DropdownMenu: { select: unknown; };
  ToggleGroup: { change: unknown; };
  ButtonGroup: { change: unknown; };
  Pagination: { change: number; };
  Segmented: { change: unknown; };
  ColorPicker: { change: string; };
  DatePicker: { change: string; };
}
/** The named slots of each type that has some (its default slot is `children`). */
export interface UiSlots {
  Dialog: "footer";
  Drawer: "footer";
}
/** One element of a spec: its type, props, children (ids), and when it shows, repeats, what its events (and `show`, any element's: first shown) and watched state do, and its named slots. A `show` or `watch` runs only what reads: no `command`, no `open`, a plugin's method only when it says `harmless`. */
export type UiElement = { [T in keyof UiProps]: {
  type: T; props?: UiProps[T]; children?: string[];
  visible?: unknown; repeat?: { statePath: string | { $item: string }; key?: string };
  on?: Record<string, UiAction | UiAction[]>;
  watch?: Record<string, UiAction | UiAction[]>;
  slots?: T extends keyof UiSlots ? Partial<Record<UiSlots[T], string[]>> : never;
} }[keyof UiProps]
  | { type: `${string}/${string}`; props?: Record<string, unknown>; children?: string[]; visible?: unknown; repeat?: { statePath: string | { $item: string }; key?: string }; on?: Record<string, UiAction | UiAction[]>; watch?: Record<string, UiAction | UiAction[]>; slots?: Record<string, string[]> };
/** A UI spec (json-render's format): `root` names the element at the top. */
export type UiSpec = { spec?: 1; root: string; elements: Record<string, UiElement>; state?: Record<string, unknown> };
/** What a view shows (`atomd.view.render`): buttons in its bar, its spec, and an element of the spec pinned below (`footer`). */
export type ViewContent = { actions?: { id: string; icon: IconName; label?: string }[]; spec?: UiSpec; footer?: string; follow?: boolean };

/** Calls (`host.call(name, data)`), answered. */
export interface HostCalls {
  /** Reads the open note.
   * @since API 2.0
   */
  "atomd.editor.read": { data: void; result: OpenDocument | null };
  /** Shows its views.
   * @since API 2.0
   */
  "atomd.view.render": { data: { view?: string; leaf?: string; content: ViewContent | null }; result: null };
  /** Shows notices.
   * @since API 2.0
   */
  "atomd.toast.show": { data: { message: string }; result: null };
  /** Reads any file.
   * @since API 2.0
   */
  "atomd.vault.read": { data: { path: string; encoding?: "utf8" | "base64" }; result: FileContent };
  /** Creates files.
   * @since API 2.0
   */
  "atomd.vault.create": { data: { path: string } & FileBody; result: { path: string; size: number; hash: string } };
  /** Writes any file.
   * @since API 2.0
   */
  "atomd.vault.write": { data: { path: string; ifHash?: string } & FileBody; result: { path: string; size: number; hash: string } };
  /** Creates and writes many files.
   * @since API 2.3
   */
  "atomd.vault.batch": { data: { ops: VaultOp[] }; result: VaultOpResult[] };
  /** Edits any file.
   * @since API 2.0
   */
  "atomd.vault.edit": { data: { path: string; edits: Edit[]; ifHash?: string }; result: { path: string; size: number; hash: string } };
  /** Renames files and folders.
   * @since API 2.0
   */
  "atomd.vault.rename": { data: { from: string; to: string }; result: { path: string; updated: string[] | number } };
  /** Reads note properties, links and tags.
   * @since API 2.0
   */
  "atomd.vault.readMetadata": { data: { path: string }; result: Metadata | null };
  /** Inserts text at the cursor.
   * @since API 2.0
   */
  "atomd.editor.insert": { data: { path: string; text: string }; result: null };
  /** Opens notes.
   * @since API 2.0
   */
  "atomd.workspace.openFile": { data: { path: string; line?: number; heading?: string }; result: null };
  /** Reads its settings.
   * @since API 2.0
   */
  "atomd.settings.get": { data: void; result: Record<string, unknown> };
  /** Changes its settings.
   * @since API 2.0
   */
  "atomd.settings.set": { data: { key: string; value: unknown }; result: null };
  /** Asks you for text.
   * @since API 2.0
   */
  "atomd.dialog.prompt": { data: { title: string; placeholder?: string; value?: string; multiline?: boolean; confirmLabel?: string }; result: string | null };
  /** Asks you to confirm.
   * @since API 2.0
   */
  "atomd.dialog.confirm": { data: { title: string; message?: string; confirmLabel?: string; danger?: boolean }; result: boolean };
  /** Shows a list to pick from.
   * @since API 2.0
   */
  "atomd.dialog.pick": { data: { title?: string; placeholder?: string; items: PickItem[] }; result: string | null };
  /** Deletes notes.
   * @since API 2.0
   */
  "atomd.vault.delete": { data: { path: string }; result: null };
  /** Replaces the selected text.
   * @since API 2.0
   */
  "atomd.editor.replaceSelection": { data: { path: string; text: string }; result: null };
  /** Reads the selection.
   * @since API 2.0
   */
  "atomd.editor.getSelection": { data: { path: string }; result: Selection };
  /** Runs editor commands.
   * @since API 2.0
   */
  "atomd.editor.runCommand": { data: { path: string; command: string; args?: unknown }; result: boolean };
  /** Replaces text in the open note.
   * @since API 2.0
   */
  "atomd.editor.replaceRange": { data: { path: string; from: number; to: number; text: string }; result: null };
  /** Opens its views in tabs.
   * @since API 2.0
   */
  "atomd.view.open": { data: { view: string; state?: unknown; focus?: boolean; placement?: "tab" | "split" | "left" | "right" | "bottom" }; result: { leaf: string } };
  /** Closes its tabs.
   * @since API 2.0
   */
  "atomd.view.close": { data: { leaf: string }; result: null };
  /** Lists its tabs.
   * @since API 2.0
   */
  "atomd.view.list": { data: void; result: Leaf[] };
  /** Talks between its panels and itself.
   * @since API 2.0
   */
  "atomd.panel.post": { data: { data: unknown; view?: string; leaf?: string }; result: null };
  /** Keeps its tabs' state.
   * @since API 2.0
   */
  "atomd.view.setState": { data: { leaf: string; state: unknown }; result: null };
  /** Names its tabs.
   * @since API 2.0
   */
  "atomd.view.setHeader": { data: { leaf: string; header: ViewHeader | null }; result: null };
  /** Names its tabs.
   * @since API 2.0
   */
  "atomd.view.setTitle": { data: { leaf: string; title?: string; icon?: string }; result: null };
  /** Moves the cursor.
   * @since API 2.0
   */
  "atomd.editor.setSelection": { data: { path: string; from: number; to?: number; scroll?: boolean; focus?: boolean }; result: { from: number; to: number } };
  /** Suggests as you type.
   * @since API 2.0
   */
  "atomd.suggest.query": { data: { seq: number; items: SuggestItem[] }; result: null };
  /** Reads the vault's link graph.
   * @since API 2.0
   */
  "atomd.vault.queryLinks": { data: { from?: string; to?: string; limit?: number; cursor?: string }; result: LinksPage };
  /** Finds where links lead.
   * @since API 2.0
   */
  "atomd.vault.resolveLinks": { data: { from: string; links: string[] }; result: { links: ResolvedLink[]; ready: boolean } };
  /** Shows its commands only where they apply.
   * @since API 2.0
   */
  "atomd.commands.setContext": { data: { key: string; value: unknown }; result: null };
  /** Reads file sizes and dates.
   * @since API 2.0
   */
  "atomd.vault.stat": { data: { path: string }; result: FileStat | null };
  /** Lists all files.
   * @since API 2.0
   */
  "atomd.vault.queryFiles": { data: FilesQuery; result: Page<FileRow> };
  /** Reads note properties, links and tags.
   * @since API 2.0
   */
  "atomd.vault.queryTasks": { data: TasksQuery; result: Page<TaskRow> };
  /** Lists all files.
   * @since API 2.0
   */
  "atomd.vault.indexStatus": { data: void; result: { ready: boolean; files: number; markdown: number } };
  /** Sees your tabs and splits.
   * @since API 2.0
   */
  "atomd.workspace.get": { data: void; result: WorkspaceState };
  /** Can rearrange and close your tabs.
   * @since API 2.0
   */
  "atomd.workspace.apply": { data: { rev: number; ops: WorkspaceOp[] }; result: { rev: number; leaves: string[] } };
  /** Reads your open notes.
   * @since API 2.0
   */
  "atomd.editor.readTextBlocks": { data: { path: string }; result: { version: number; blocks: { from: number; type: string; text: string }[] } };
  /** Shows cards beside your open notes.
   * @since API 2.0
   */
  "atomd.editor.setMargin": { data: { path: string; margin: string; version: number; cards: MarginCard[] }; result: null };
  /** Marks text in your open notes.
   * @since API 2.0
   */
  "atomd.editor.decorate": { data: { path: string; set?: string; version: number; marks: EditorMark[] }; result: null };
  /** Counts the vault's tags.
   * @since API 2.0
   */
  "atomd.vault.listTags": { data: { prefix?: string } | void; result: { tag: string; count: number }[] };
  /** Changes note properties.
   * @since API 2.0
   */
  "atomd.vault.setFrontmatter": { data: { path: string; set?: Record<string, unknown>; remove?: string[] }; result: null };
  /** Shows dialogs of its own.
   * @since API 2.0
   */
  "atomd.dialog.show": { data: { id: string; title: string; spec?: UiSpec; view?: string; data?: unknown; size?: "small" | "medium" | "large" | "full"; width?: number; height?: number; buttons?: { id: string; label: string; variant?: "primary" | "danger" }[] }; result: { button: string | null; values: Record<string, unknown>; state?: Record<string, unknown>; value?: unknown } | null };
  /** Fills its submenus.
   * @since API 2.0
   */
  "atomd.menu.setItems": { data: { submenu: string; items: MenuItem[] | null }; result: null };
  /** Closes its dialogs.
   * @since API 2.0
   */
  "atomd.dialog.close": { data: { id: string; button?: string; value?: unknown }; result: null };
  /** Keeps data of its own.
   * @since API 2.0
   */
  "atomd.storage.get": { data: { key: string; scope?: StorageScope }; result: unknown };
  /** Keeps data of its own.
   * @since API 2.0
   */
  "atomd.storage.set": { data: { key: string; value: unknown; scope?: StorageScope }; result: null };
  /** Keeps data of its own.
   * @since API 2.0
   */
  "atomd.storage.delete": { data: { key: string; scope?: StorageScope }; result: null };
  /** Keeps data of its own.
   * @since API 2.0
   */
  "atomd.storage.list": { data: { prefix?: string; after?: string; limit?: number; values?: boolean; scope?: StorageScope }; result: { entries: { key: string; value?: unknown }[]; next: string | null } };
  /** Keeps data of its own.
   * @since API 2.0
   */
  "atomd.storage.batch": { data: { ops: ({ op: "set"; key: string; value: unknown } | { op: "delete"; key: string })[]; scope?: StorageScope }; result: null };
  /** Keeps data of its own.
   * @since API 2.0
   */
  "atomd.storage.usage": { data: { scope?: StorageScope }; result: { bytes: number; limit: number } };
  /** Calls other plugins using exact call grants in capabilities.host.
   * @since API 2.0
   */
  "atomd.plugins.call": { data: { plugin: string; method: string; args?: unknown; timeout?: number }; result: unknown };
  /** Answers other plugins.
   * @since API 2.0
   */
  "atomd.plugins.request": { data: { seq: number; result?: unknown; error?: string | null }; result: null };
  /** Tells other plugins of its events.
   * @since API 2.0
   */
  "atomd.plugins.emit": { data: { topic: string; data?: unknown }; result: { heard: number } };
  /** Lists plugins named in exact call or listen grants in capabilities.host.
   * @since API 2.0
   */
  "atomd.plugins.list": { data: void; result: PluginInfo[] };
  /** Opens links in your browser.
   * @since API 2.0
   */
  "atomd.app.openUrl": { data: { url: string }; result: null };
  /** Creates folders.
   * @since API 2.0
   */
  "atomd.vault.createFolder": { data: { path: string }; result: { path: string } };
  /** Copies files.
   * @since API 2.0
   */
  "atomd.vault.copy": { data: { from: string; to: string }; result: { path: string; size: number } };
  /** Marks files in the sidebar.
   * @since API 2.0
   */
  "atomd.workspace.decorateFiles": { data: { set?: string; files: Record<string, { icon?: string; glyph?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; badge?: string; tooltip?: string }> | null }; result: null };
  /** Edits the open note.
   * @since API 2.0
   */
  "atomd.editor.edit": { data: { path: string; version?: number; changes: { from: number; to?: number; text?: string }[]; selection?: { from: number; to?: number } }; result: { version: number } };
  /** Takes what you paste into notes.
   * @since API 2.0
   */
  "atomd.editor.willPaste": { data: { seq: number; text?: string | null; handled?: boolean }; result: null };
  /** Previews links.
   * @since API 2.0
   */
  "atomd.link.preview": { data: { seq: number; title?: string | null; spec: UiSpec | null }; result: null };
  /** Edits notes as you save them.
   * @since API 2.0
   */
  "atomd.editor.willSave": { data: { seq: number }; result: null };
  /** Edits a task in a note.
   * @since API 2.0
   */
  "atomd.vault.setTask": { data: SetTask; result: null };
  /** Sees atomd's and other plugins' commands.
   * @since API 2.0
   */
  "atomd.commands.list": { data: void; result: CommandInfo[] };
  /** Runs atomd's and other plugins' commands.
   * @since API 2.0
   */
  "atomd.commands.run": { data: { id: string }; result: boolean };
  /** Tells what its tabs show.
   * @since API 2.0
   */
  "atomd.view.setContext": { data: { leaf: string; context: ViewContext | null }; result: null };
  /** Opens its tabs in windows of their own, kept on top when you allow it.
   * @since API 2.0
   */
  "atomd.view.popOut": { data: { leaf: string; onTop?: boolean }; result: null };
  /** Moves its tabs between the main area and the docks.
   * @since API 2.0
   */
  "atomd.view.move": { data: { leaf: string; placement: "tab" | "left" | "right" | "bottom" }; result: null };
  /** Answers chats.
   * @since API 2.0
   */
  "atomd.chat.update": { data: { chat: string; updates: AgentUpdate[] }; result: null };
  /** Asks you in chats.
   * @since API 2.0
   */
  "atomd.chat.ask": { data: { chat: string; title: string; description?: string; subject?: unknown; options: { id: string; name: string; kind: "allow_once" | "allow_always" | "reject_once" | "reject_always" }[] }; result: { outcome: "selected"; optionId: string } | { outcome: "cancelled" } };
  /** Answers chats.
   * @since API 2.0
   */
  "atomd.chat.setState": { data: { chat: string; state: unknown }; result: null };
  /** Offers agents.
   * @since API 2.0
   */
  "atomd.chat.registerAgent": { data: { id: string; title: string; icon?: string }; result: null };
  /** Offers agents.
   * @since API 2.0
   */
  "atomd.chat.unregisterAgent": { data: { id: string }; result: null };
  /** Adds tools and steps to atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.hook": { data: { seq: number; result?: unknown; error?: string | null }; result: null };
  /** Adds tools and steps to atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.updateTool": { data: { seq: number; partial: AgentToolResult }; result: null };
  /** Sends messages in chats with atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.send": { data: { chat: string; text: string; deliverAs?: "steer" | "followUp" }; result: null };
  /** Sees and sets the tools of atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.listTools": { data: { chat: string }; result: { all: AgentToolInfo[]; active: string[] } };
  /** Sees and sets the tools of atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.setActiveTools": { data: { chat: string; tools: string[] }; result: null };
  /** Adds tools and steps to atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.appendEntry": { data: { chat: string; customType: string; data?: unknown }; result: null };
  /** Adds tools and steps to atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.listEntries": { data: { chat: string; customType?: string }; result: AgentEntry[] };
  /** Sees and sets the model of atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.listModels": { data: { chat?: string } | void; result: { all: AgentModelInfo[]; current: string | null } };
  /** Sees and sets the model of atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.setModel": { data: { model: string | null; chat?: string }; result: null };
  /** Proposes changes to your notes for you to review.
   * @since API 2.0
   */
  "atomd.review.propose": { data: { path: string; reason?: string } & ({ text: string; ifHash?: string } | { edits: Edit[]; ifHash?: string } | { before: string }); result: { changed: boolean } };
  /** Sees your pinned notes and folders.
   * @since API 2.0
   */
  "atomd.pins.list": { data: void; result: { enabled: boolean; pins: { path: string; folder: boolean }[] } };
  /** Sees the changes waiting for your review.
   * @since API 2.0
   */
  "atomd.review.list": { data: { path?: string }; result: { version: number; changes: ReviewChange[] } | { files: { path: string; sources: string[] }[] } };
  /** Accepts or rejects the changes waiting for your review.
   * @since API 2.0
   */
  "atomd.review.settle": { data: { path: string; accept: boolean; ids?: number[] }; result: null };
  /** Sees what you are looking at: the current document, its selection and the tabs shown.
   * @since API 2.0
   */
  "atomd.workspace.getContext": { data: void; result: WorkspaceContext };
  /** Searches the text of your notes.
   * @since API 2.0
   */
  "atomd.vault.search": { data: { query: string; limit?: number; snippets?: boolean }; result: { hits: { path: string; title: string; score: number; snippet?: { text: string; marks: [number, number][] } }[]; ready: boolean; enabled: boolean } };
  /** Shows menus of its own.
   * @since API 2.0
   */
  "atomd.menu.show": { data: { items: ({ id: string; label: string; icon?: string; checked?: boolean; disabled?: boolean; danger?: boolean } | { separator: true })[]; at?: { x: number; y: number } }; result: string | null };
  /** Downloads files into its own folder.
   * @since API 2.0
   */
  "atomd.data.download": { data: { url: string; to: string; sha256?: string; headers?: Record<string, string> }; result: { path: string; size: number; sha256: string } };
  /** Unpacks archives in its own folder.
   * @since API 2.0
   */
  "atomd.data.unzip": { data: { from: string; to: string; include?: string[] }; result: { files: string[]; bytes: number } };
  /** Keeps databases of its own.
   * @since API 2.0
   */
  "atomd.db.exec": { data: { sql: string; params?: unknown[]; db?: string; scope?: "device" | "vault" }; result: { changes: number; lastId?: number } };
  /** Keeps databases of its own.
   * @since API 2.0
   */
  "atomd.db.query": { data: { sql: string; params?: unknown[]; db?: string; scope?: "device" | "vault"; limit?: number }; result: { columns: string[]; rows: unknown[][]; more: boolean } };
  /** Keeps databases of its own.
   * @since API 2.0
   */
  "atomd.db.batch": { data: { sql: string; rows: unknown[][]; db?: string; scope?: "device" | "vault" }; result: { changes: number } };
  /** Reads whiteboards.
   * @since API 2.0
   */
  "atomd.canvas.read": { data: { path: string }; result: { path: string; rev: string; nodes: CanvasNode[]; edges: CanvasEdge[] } };
  /** Edits whiteboards.
   * @since API 2.0
   */
  "atomd.canvas.apply": { data: { path: string; rev?: string; ops: CanvasOp[] }; result: { rev: string; ids: string[] } };
  /** Shows atomd's menus of your files.
   * @since API 2.0
   */
  "atomd.menu.showFile": { data: { path: string; inside?: boolean; at?: { x: number; y: number } }; result: null };
  /** Copies files you pick into its own folder.
   * @since API 2.0
   */
  "atomd.data.pick": { data: { to: string; title?: string; filters?: { name?: string; extensions: string[] }[]; multiple?: boolean }; result: { path: string; name: string; size: number }[] | null };
  /** Sees your speech models.
   * @since API 2.0
   */
  "atomd.voice.listModels": { data: void; result: VoiceModel[] };
  /** Turns audio into text with your AI providers.
   * @since API 2.0
   */
  "atomd.voice.transcribe": { data: { from?: string; path?: string; model?: string; lang?: string; timestamps?: boolean; prompt?: string }; result: Transcript };
  /** Reads text aloud with your AI providers.
   * @since API 2.0
   */
  "atomd.voice.speak": { data: { text: string; model?: string; voice?: string; rate?: number; format?: "mp3" | "wav" | "opus" | "aac" | "flac"; to?: string }; result: { id: number } | { path: string; size: number } };
  /** Reads text aloud with your AI providers.
   * @since API 2.0
   */
  "atomd.voice.stopSpeaking": { data: { id: number }; result: null };
  /** Listens through your microphone.
   * @since API 2.0
   */
  "atomd.voice.startListening": { data: { model?: string; lang?: string; partial?: boolean; maxMs?: number }; result: { session: number; model: string } };
  /** Listens through your microphone.
   * @since API 2.0
   */
  "atomd.voice.stopListening": { data: { session: number }; result: Transcript };
  /** Listens through your microphone.
   * @since API 2.0
   */
  "atomd.voice.cancelListening": { data: { session: number }; result: null };
  /** Records audio.
   * @since API 2.0
   */
  "atomd.recording.listSources": { data: void; result: RecordSource[] };
  /** Records audio.
   * @since API 2.0
   */
  "atomd.recording.start": { data: { source?: RecordSource; model?: string; lang?: string; maxMs?: number }; result: { session: number; model: string; source: RecordSource } };
  /** Records audio.
   * @since API 2.0
   */
  "atomd.recording.pause": { data: { session: number }; result: null };
  /** Records audio.
   * @since API 2.0
   */
  "atomd.recording.resume": { data: { session: number }; result: null };
  /** Records audio.
   * @since API 2.0
   */
  "atomd.recording.stop": { data: { session: number; to?: string }; result: Recorded };
  /** Records audio.
   * @since API 2.0
   */
  "atomd.recording.cancel": { data: { session: number }; result: null };
  /** Wakes itself at set times.
   * @since API 2.0
   */
  "atomd.schedules.set": { data: ScheduleSet; result: { id: string; next: number | null } };
  /** Wakes itself at set times.
   * @since API 2.0
   */
  "atomd.schedules.cancel": { data: { id: string }; result: null };
  /** Wakes itself at set times.
   * @since API 2.0
   */
  "atomd.schedules.list": { data: void; result: Schedule[] };
  /** Shows system notifications.
   * @since API 2.0
   */
  "atomd.notifications.show": { data: Notify & { id: string }; result: { shown: boolean } };
  /** Shows system notifications.
   * @since API 2.0
   */
  "atomd.notifications.close": { data: { id: string }; result: null };
  /** Sees which apps use the microphone or play sound.
   * @since API 2.0
   */
  "atomd.audio.listApps": { data: void; result: AudioApp[] };
  /** Chats with your AI models.
   * @since API 2.0
   */
  "atomd.ai.listModels": { data: { kind?: "chat" | "embed" } | void; result: AiModel[] | EmbedModel[] };
  /** Chats with your AI models.
   * @since API 2.0
   */
  "atomd.ai.chat": { data: { messages: ChatMessage[]; model?: string; maxTokens?: number; temperature?: number; json?: boolean; stream?: boolean }; result: ChatReply | { id: number } };
  /** Chats with your AI models.
   * @since API 2.0
   */
  "atomd.ai.cancel": { data: { id: number }; result: null };
  /** Turns text into vectors with your AI models.
   * @since API 2.0
   */
  "atomd.ai.embed": { data: { input: string | string[]; model?: string; dimensions?: number }; result: Embedded };
  /** Checks UI specs.
   * @since API 2.0
   */
  "atomd.spec.check": { data: { spec?: UiSpec | string; path?: string }; result: { problems: string[]; layout: string[] } };
  /** Checks UI specs.
   * @since API 2.0
   */
  "atomd.spec.catalog": { data: {}; result: { prompt: string } };
  /** Adds attachments to notes.
   * @since API 2.0
   */
  "atomd.vault.attach": { data: { to: string; name: string; data?: string; from?: string; mime?: string }; result: { path: string; link: string; markdown: string } };
  /** Changes the window's look for the moment.
   * @since API 2.0
   */
  "atomd.app.setLook": { data: { set?: string; tokens: Record<string, LookValue | { light: LookValue; dark: LookValue }> | null }; result: null };
  /** Dresses notes above their titles.
   * @since API 2.0
   */
  "atomd.editor.setHeader": { data: { path: string; header: FileHeader | null }; result: null };
  /** Finds and makes daily and periodic notes.
   * @since API 2.0
   */
  "atomd.vault.periodicFile": { data: { period?: "day" | "week" | "month" | "quarter" | "year"; date?: string; create?: boolean }; result: { path: string; exists: boolean; created: boolean } | null };
  /** Reads the data tables you bind to its blocks.
   * @since API 2.0
   */
  "atomd.vault.queryRows": { data: RowsQuery; result: TableRows };
  /** Changes the data tables you bind to its blocks.
   * @since API 2.0
   */
  "atomd.vault.addRow": { data: { path: string; table?: string; values?: Record<string, unknown>; before?: string | null }; result: { id: string; file?: string } };
  /** Changes the data tables you bind to its blocks.
   * @since API 2.0
   */
  "atomd.vault.updateRow": { data: { path: string; table?: string; row: string; values: Record<string, unknown> }; result: null };
  /** Changes the data tables you bind to its blocks.
   * @since API 2.0
   */
  "atomd.vault.deleteRow": { data: { path: string; table?: string; row: string }; result: null };
  /** Changes the data tables you bind to its blocks.
   * @since API 2.0
   */
  "atomd.vault.moveRow": { data: { path: string; table?: string; row: string; before?: string | null }; result: null };
  /** Writes under a heading of a note.
   * @since API 2.0
   */
  "atomd.vault.setSection": { data: { path: string; heading: string; text: string; level?: number; create?: boolean }; result: null };
  /** Draws code blocks and file embeds in notes.
   * @since API 2.0
   */
  "atomd.block.setState": { data: { key: string; state: unknown }; result: null };
  /** Changes where links to a file lead in notes.
   * @since API 2.0
   */
  "atomd.vault.relink": { data: { path: string; from: string; to: string }; result: { path: string; count: number; hash: string } };
  /** Exports notes as files of its kind.
   * @since API 2.0
   */
  "atomd.export.run": { data: { seq: number; data?: string; from?: string; error?: string }; result: null };
  /** Draws its blocks in exported notes.
   * @since API 2.0
   */
  "atomd.export.block": { data: { seq: number; items: { key: string; src?: string; text?: string }[] }; result: null };
  /** Keeps your vault's synced data in a storage of its own.
   * @since API 2.0
   */
  "atomd.sync.request": { data: { seq: number; data?: string | null; entries?: { key: string; size: number; modified?: number }[]; size?: number | null; folders?: string[]; error?: { kind: "transient" | "busy" | "unavailable" | "auth" | "quota" | "permanent"; message: string; retryAfter?: number } }; result: null };
  /** Sees which part of the open note shows.
   * @since API 2.0
   */
  "atomd.editor.getVisibleRange": { data: { path: string }; result: { from: number; to: number } | null };
  /** Reads any file.
   * @since API 2.0
   */
  "atomd.vault.readBlocks": { data: { path: string; limit?: number; cursor?: string }; result: FileBlocks };
  /** Reads any file.
   * @since API 2.0
   */
  "atomd.pdf.readMarks": { data: { path: string }; result: PdfMarks };
  /** Marks PDFs.
   * @since API 2.0
   */
  "atomd.pdf.addMark": { data: { path: string; page: number; text?: string; region?: [number, number, number, number]; kind?: "highlight" | "underline"; color?: string; comment?: string; ifHash?: string }; result: { id: string; mark: PdfMark; hash: string } };
  /** Marks PDFs.
   * @since API 2.0
   */
  "atomd.pdf.updateMark": { data: { path: string; id: string; kind?: "highlight" | "underline"; color?: string; comment?: string; ifHash?: string }; result: { mark: PdfMark; hash: string } };
  /** Marks PDFs.
   * @since API 2.0
   */
  "atomd.pdf.deleteMark": { data: { path: string; id: string; ifHash?: string }; result: { hash: string } };
  /** Scrolls the open note.
   * @since API 2.2
   */
  "atomd.editor.scrollTo": { data: { path: string; pos: number; align?: "start" | "center" }; result: null };
}

/** Posts (`host.post(name, data)`), without a result. */
export interface HostPosts {
  /** Shows its views.
   * @since API 2.0
   */
  "atomd.view.render": Pick<HostCalls["atomd.view.render"], "data">;
  /** Shows notices.
   * @since API 2.0
   */
  "atomd.toast.show": Pick<HostCalls["atomd.toast.show"], "data">;
  /** Shows a status bar item.
   * @since API 2.0
   */
  "atomd.statusBar.set": { data: { id?: string; text?: string | null; tooltip?: string; icon?: string } };
  /** Draws code blocks and file embeds in notes.
   * @since API 2.0
   */
  "atomd.ui.block": { data: { key: string; spec: UiSpec } };
  /** Updates its toolbar buttons.
   * @since API 2.0
   */
  "atomd.toolbar.set": { data: { item: string; icon?: string; title?: string; active?: boolean; disabled?: boolean; hidden?: boolean; open?: boolean } };
  /** Talks between its panels and itself.
   * @since API 2.0
   */
  "atomd.panel.post": Pick<HostCalls["atomd.panel.post"], "data">;
  /** Keeps its tabs' state.
   * @since API 2.0
   */
  "atomd.view.setState": Pick<HostCalls["atomd.view.setState"], "data">;
  /** Suggests as you type.
   * @since API 2.0
   */
  "atomd.suggest.query": Pick<HostCalls["atomd.suggest.query"], "data">;
  /** Marks your tabs.
   * @since API 2.0
   */
  "atomd.workspace.decorateTab": { data: { leaf: string; badge?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; icon?: string; tooltip?: string } };
  /** Answers other plugins.
   * @since API 2.0
   */
  "atomd.plugins.request": Pick<HostCalls["atomd.plugins.request"], "data">;
  /** Adds tools and steps to atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.hook": Pick<HostCalls["atomd.agent.hook"], "data">;
  /** Adds tools and steps to atomd's agent.
   * @since API 2.0
   */
  "atomd.agent.updateTool": Pick<HostCalls["atomd.agent.updateTool"], "data">;
  /** Draws the formulas in notes.
   * @since API 2.0
   */
  "atomd.ui.math": { data: { key: string; src: string; width: number; height: number; baseline?: number } | { key: string; error: string } };
}
```
