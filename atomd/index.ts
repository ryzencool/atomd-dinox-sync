// Typed helpers for atomd's plugin API 1 (https://app.dinoai.fun/docs/atomd/dev/reference/host-api/).
// atomd generates the atomd/ folder; `atomd plugin sync` rewrites it.
import { platform } from "nsh";
import { host } from "./host";
import { locale, type Reload } from "./ui";
export * from "./ui";
export * from "./elements";
import type { Edit, FileBody, FilesQuery, FileRow, HostCalls, HostParams, HostPosts, IconName, Page, TaskRow, VaultChange, UiAction, UiElement, UiProps, UiSpec, ViewContent, PickItem, SetTask, TasksQuery, RowsQuery, MarginCard, ViewHeader, NoteHeader, CanvasOp, Transcript, TranscriptSegment, VoiceEnded, RecordSource, Recorded, RecordedAudio, RecordStatus, AiModel, ChatMessage, ChatReply, AudioApp, AgentHooks, AgentEvents, AgentToolResult, AgentToolInfo, AgentStreamPiece, AgentEntry, AgentModelInfo, MentionItem, MentionContent } from "./api";
export type { CommandInfo, Edit, NoteHeader, LookValue, HostParams, IconName, UiAction, UiElement, UiExpr, UiProps, UiSpec, ViewContent, Metadata, OpenDocument, FileContent, FileBody, FileStat, LinksPage, Condition, FileField, TaskField, Sort, FileCount, FilesQuery, TasksQuery, Page, FileRow, TaskRow, TableRow, TableField, TableRows, RowsQuery, VaultChange, PickItem, SetTask, PreviewBlock, SelectedFiles, Transcript, TranscriptSegment, VoiceEnded, VoiceModel, RecordSource, Recorded, RecordedAudio, RecordStatus, AiModel, ChatMessage, ChatReply, AudioApp, AgentHooks, AgentEvents, AgentMessage, AgentToolResult, AgentToolInfo, AgentStreamPiece, AgentEntry, AgentModelInfo, MentionItem, MentionContent } from "./api";

/** Calls an API and reads its result. */
export function call<K extends keyof HostCalls>(
  name: K, data: HostCalls[K]["data"], options?: { timeout?: number },
): Promise<HostCalls[K]["result"]> {
  return host.call<HostCalls[K]["result"]>(name, data, options);
}

/** Posts to an API, discarding its result if it also accepts calls. */
export function post<K extends keyof HostPosts>(name: K, data: HostPosts[K]["data"]) {
  return host.post(name, data);
}

/** One of `contributes.settings` in manifest.json. */
export type SettingSpec = {
  key: string;
  type: "string" | "number" | "boolean" | "select" | "secret";
  title: string;
  description?: string;
  default?: unknown;
  options?: { value: unknown; label: string }[];
  placeholder?: string;
};

/** Where a command ran: the open note (quick open, a hotkey) or the menu's note, and the selected text from the editor's menu.
 * From a key in the note editor (API 1.24): the `key` pressed and where the cursor was, `editor`.
 * From a "new" menu (API 1.61): the `folder` to make it in. From a block's menu (API 1.61): the `block`. */
export type CommandContext = {
  path: string | null;
  selection?: string;
  menu?: "editor" | "file" | "files" | "tab" | "canvas" | "new" | "block" | "header";
  folder?: string;
  block?: { type: string; from: number; to: number; text: string };
  paths?: string[];
  fileCount?: number;
  leaf?: string;
  key?: string;
  editor?: { from: number; to: number; version: number };
};

/** `key` names the code block or file embed when `view` is "block". */
export type ViewEvent = {
  view: string; id: string; action: "press" | "submit" | "change" | "select" | "drop"; value: unknown; key?: string; leaf?: string;
  /** From a spec: the params of its `emit` action, and the spec's state when it has one. */
  params?: Record<string, unknown>; state?: Record<string, unknown>;
  /** In a margin (`view` is `margin:<id>`): the card, and the note beside it. */
  card?: string; path?: string;
};

/** A batch of `atomd.vault.changed`, sent after atomd's index has it (a
 * query then sees it). `all`: too many to list, query again. `links`:
 * where links point may have changed (or the first index finished). */
export type VaultChanged = { changes: VaultChange[]; all: boolean; links: boolean };

export const params = new Proxy({} as HostParams, {
  get: (_, key) => (host.params as Record<PropertyKey, unknown>)[key],
  has: (_, key) => key in (host.params as object),
  ownKeys: () => Reflect.ownKeys(host.params as object),
  getOwnPropertyDescriptor: (_, key) => Reflect.getOwnPropertyDescriptor(host.params as object, key),
});

/** Where the plugin runs, under Obsidian's names (its `Platform`), from
 * NSH's `platform`: fixed while it runs. `isPhone` and `isTablet` are the
 * device; a view lays out by the room it is given instead
 * (`horizontalSizeClass()`, `windowSize()` or `onLayout` from "nsh";
 * docs/plugins.md, Responsive panels). An OS NSH adds later shows in
 * `name`, with every `is…` of an OS false. */
export const Platform = {
  /** NSH's name of the platform: "macos", "windows", "linux", "ios",
   * "android", "web", or one it adds later. */
  name: platform.name as string,
  /** Desktop behavior: a mouse and windows (macOS, Windows, Linux). */
  isDesktop: platform.desktop,
  /** Touch first: a phone or a tablet. */
  isMobile: !platform.desktop,
  isMacOS: platform.os === "macos",
  isWin: platform.os === "windows",
  isLinux: platform.os === "linux",
  isIosApp: platform.os === "ios",
  isAndroidApp: platform.os === "android",
  /** A phone: little room, one hand. */
  isPhone: platform.idiom === "phone",
  /** A tablet (an iPad): room for more, but touch. */
  isTablet: platform.idiom === "pad",
} as const;

type AppState = { locale: string; theme: { mode: "light" | "dark"; id: string } };


/** The app's language or theme changed. */
export const onAppChanged = (listener: (app: AppState) => void) =>
  host.on<AppState>("atomd.app.changed", listener);



/** Looks up a message in the packaged i18n catalogs and substitutes %{name} variables; with
 * `count: 1`, `key.one` when the catalog has it. In a surface, the surface draws again when the
 * language changes. */
export function t(key: string, vars?: Record<string, string | number>): string {
  const catalogs = params.i18n ?? {};
  const tag = locale();
  const order = [tag, tag.split("-")[0], "en", ...Object.keys(catalogs).sort()];
  const has = (catalog: Record<string, string>, k: string) => Object.prototype.hasOwnProperty.call(catalog, k);
  for (const tag of order) {
    const catalog = catalogs[tag];
    if (catalog && has(catalog, key)) {
      // A count of one says `key.one` when this language has it ("1 word").
      const text = vars?.count === 1 && has(catalog, key + ".one") ? catalog[key + ".one"] : catalog[key];
      return text.replace(/%\{([^}]+)\}/g, (placeholder, name: string) =>
        vars && Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : placeholder);
    }
  }
  return key;
}

/** The document open in the editor (unsaved typing included), or null. Needs `atomd.editor.read`. */
export const readEditor = () => call("atomd.editor.read", undefined);

/** Shows a toast. Needs `atomd.ui.notify`. */
export const notify = (message: string) => post("atomd.ui.notify", { message });

/** Any file by its vault-relative path, as text (`base64`: as `data`); an
 * open document as the user sees it. Needs `atomd.vault.read`. */
export const readFile = (path: string, encoding?: "utf8" | "base64") =>
  call("atomd.vault.read", encoding ? { path, encoding } : { path });

/** Makes a file (and its folders); rejects if it exists. Needs `atomd.vault.create`. */
export const createFile = (path: string, body: FileBody) =>
  call("atomd.vault.create", { path, ...body } as HostCalls["atomd.vault.create"]["data"]);

/** Replaces a file's content; `ifHash` rejects with ERR_CONFLICT when it
 * changed since it was read. Needs `atomd.vault.write`. */
export const writeFile = (path: string, body: FileBody, ifHash?: string) =>
  call("atomd.vault.write", { path, ...body, ...(ifHash ? { ifHash } : {}) } as HostCalls["atomd.vault.write"]["data"]);

/** Replaces each `find` (which must occur once) with `replace` in a text
 * file, as one undo step when it's open. Needs `atomd.vault.edit`. */
export const editFile = (path: string, edits: Edit[], ifHash?: string) =>
  call("atomd.vault.edit", ifHash ? { path, edits, ifHash } : { path, edits });

/** Rewrites a text file with `fn`, retrying a concurrent change up to three times. */
export async function process(path: string, fn: (text: string) => string): Promise<{ hash: string }> {
  for (let retries = 0; ; retries++) {
    const file = await readFile(path);
    try {
      return await writeFile(path, { text: fn(file.text ?? "") }, file.hash);
    } catch (error) {
      if (!String(error).includes("ERR_CONFLICT") || retries === 3) throw error;
    }
  }
}

/** Moves a file and the links to it (`updated`: the files changed); rejects if `to` exists. Needs `atomd.vault.rename`. */
export const renameFile = (from: string, to: string) =>
  call("atomd.vault.rename", { from, to });

/** A Markdown file's front matter, headings, links, tags and tasks; null for other files. Needs `atomd.vault.metadata`. */
export const getMetadata = (path: string) => call("atomd.vault.metadata", { path });

/** The vault's files from atomd's index: their fields, tags, front
 * matter, `preview` and counts, a page at a time. Needs `atomd.vault.files`. */
export const queryFiles = (query: FilesQuery = {}) => call("atomd.vault.files", query);

/** `queryFiles` of the Markdown files only. Needs `atomd.vault.files`. */
export const queryMarkdown = (query: FilesQuery = {}) => {
  const markdown = { field: "markdown" as const, value: true };
  return queryFiles({ ...query, where: query.where ? { and: [markdown, query.where] } : markdown });
};

/** The tasks in the vault's Markdown files, a page at a time. Needs `atomd.vault.tasks`. */
export const queryTasks = (query: TasksQuery = {}) => call("atomd.vault.tasks", query);

async function* pages<Row>(load: (cursor: string | null) => Promise<Page<Row>>): AsyncGenerator<Row> {
  let cursor: string | null = null;
  do {
    const page: Page<Row> = await load(cursor);
    yield* page.rows;
    cursor = page.next;
  } while (cursor !== null);
}

/** Every file that matches, page after page. Needs `atomd.vault.files`. */
export const eachFile = (query: Omit<FilesQuery, "cursor"> = {}): AsyncGenerator<FileRow> =>
  pages((cursor) => queryFiles({ ...query, cursor }));

/** Every task that matches, page after page. Needs `atomd.vault.tasks`. */
export const eachTask = (query: Omit<TasksQuery, "cursor"> = {}): AsyncGenerator<TaskRow> =>
  pages((cursor) => queryTasks({ ...query, cursor }));

/** Updates a task in one edit. Needs `atomd.vault.setTask`. */
export const setTask = (task: SetTask) => call("atomd.vault.setTask", task);

/** A data table as a block's `table` input gives it: its file and table. */
export type TableRef = { path: string; table?: string };
/** A page of a table's rows, cells by field id (`row.cells[inputs.status]`):
 * a view's (`view`), those holding `where`'s values, in `sort`'s order. A
 * table bound to one of its blocks, or any when it may read files (API 1.64). */
export const rowsOf = (table: TableRef, query: Omit<RowsQuery, "path" | "table"> = {}) =>
  call("atomd.vault.rows", { ...query, path: table.path, table: table.table });
/** Adds a row (`values` by field id) above `before` (none: last); its id,
 * and in a note table the note made for it (`note`, named by its title, in
 * the table's folder for new notes). A table bound with `access: "write"`
 * (API 1.64). */
export const addRow = (table: TableRef, values: Record<string, unknown> = {}, before?: string | null) =>
  call("atomd.vault.addRow", { path: table.path, table: table.table, values, before });
/** Sets cells of row `row` (`values` by field id), as one undo step (API 1.64). */
export const updateRow = (table: TableRef, row: string, values: Record<string, unknown>) =>
  call("atomd.vault.updateRow", { path: table.path, table: table.table, row, values });
/** Deletes row `row` (not a note table's: its notes are its rows) (API 1.64). */
export const deleteRow = (table: TableRef, row: string) =>
  call("atomd.vault.deleteRow", { path: table.path, table: table.table, row });
/** Moves row `row` above `before` (none: last) (API 1.64). */
export const moveRow = (table: TableRef, row: string, before?: string | null) =>
  call("atomd.vault.moveRow", { path: table.path, table: table.table, row, before });

/** Writes `text` under heading `heading` (no `#`) of note `path`: what
 * was there up to the next heading as high goes. The heading (`level`, 2:
 * `##`) and the note are made when missing, unless `create` is false.
 * Needs `atomd.vault.setSection` (API 1.64). */
export const setSection = (path: string, heading: string, text: string, opts: { level?: number; create?: boolean } = {}) =>
  call("atomd.vault.setSection", { path, heading, text, ...opts });

/** atomd's commands and the on plugins'. Needs atomd.commands.list (API 1.29). */
export const listCommands = () => call("atomd.commands.list", undefined);

/** Runs a command (`atomd:new-note`, `<plugin>:<command>`); false when its
 * `when` doesn't hold. Declare atomd.commands.run by name (API 1.29). */
export const runCommand = (id: string) => call("atomd.commands.run", { id });

/** The links from a file (`from`) or to it (`to`), a page at a time. Needs `atomd.vault.links`. */
export const getLinks = (query: HostCalls["atomd.vault.links"]["data"]) => call("atomd.vault.links", query);

/** Inserts at the open note's cursor (lines as Markdown blocks), one undo step. Needs `atomd.editor.insert`. */
export const insertAtCursor = (path: string, text: string) =>
  call("atomd.editor.insert", { path, text });

/** The open document's text changed in the editor, 500 ms after edits stop (needs `atomd.editor.read`). */
export const onEditorEdited = (fn: (path: string) => void) =>
  host.on<{ path: string }>("atomd.editor.edited", (d) => fn(d.path));

/** At start and whenever the editor shows another document (needs `atomd.editor.read`). */
export const onEditorChanged = (fn: (path: string | null) => void) =>
  host.on<{ path: string | null }>("atomd.editor.changed", (d) => fn(d.path));

/** Sets what atomd draws above note `path`'s title (null: nothing);
 * kept while a view shows the note. Needs `atomd.editor.setHeader` (API 1.62). */
export const setNoteHeader = (path: string, header: NoteHeader | null) =>
  call("atomd.editor.setHeader", { path, header });

/** atomd asks for a note's header when a view shows it, and for every note
 * in view when the plugin starts: return it (null: none). Call
 * `setNoteHeader` when it changes while shown. Needs `atomd.editor.setHeader` (API 1.62). */
export const onNoteHeader = (fn: (path: string) => NoteHeader | null | Promise<NoteHeader | null>) =>
  host.on<{ path: string }>("atomd.editor.header", async (d) => {
    try { await setNoteHeader(d.path, await fn(d.path)); } catch (e) { console.error(e); }
  });

/** The cover, the icon (`id` "cover", "icon") or one of your buttons above
 * note `path`'s title was pressed. */
export const onNoteHeaderPress = (fn: (id: string, path: string) => void) =>
  host.on<{ view: string; id: string; action: string; path?: string }>("atomd.view.event", (e) => {
    if (e.view === "header" && e.action === "press" && e.path) fn(e.id, e.path);
  });

/** A press on one of your `editorMarks` that has `press` (API 1.69). */
export interface MarkPress {
  /** The mark's id in your manifest. */
  id: string;
  /** The same for the same mark and text. */
  key: string;
  /** The note it is in. */
  path: string;
  /** The match: where it is at `version`, its text and named groups. */
  version: number;
  from: number;
  to: number;
  text: string;
  groups: Record<string, string>;
}

/** Mark `id` of your `editorMarks` (with `press: true`) was pressed (API 1.69). */
export const onMarkPress = (id: string, fn: (press: MarkPress) => void) =>
  host.on<MarkPress>("atomd.editor.markPress", (d) => {
    if (d.id === id) fn(d);
  });

/** Puts `text` in place of the pressed mark, as one undo step, moved
 * through what the user typed since. Needs `atomd.editor.transaction`. */
export const replaceMark = (press: MarkPress, text: string) =>
  call("atomd.editor.transaction", {
    path: press.path,
    version: press.version,
    changes: [{ from: press.from, to: press.to, text }],
  });

/** The user ran one of the commands in your manifest (quick open, a hotkey or a menu). */
export const onCommand = (fn: (id: string, context: CommandContext) => void) =>
  host.on<{ id: string; context: CommandContext }>("atomd.command", (d) =>
    fn(d.id, d.context ?? { path: null }),
  );

export const onUri = (action: string, fn: (query: Record<string, string>, url: string) => void) =>
  host.on<{ action: string; query: Record<string, string>; url: string }>("atomd.uri.opened", (d) => {
    if (d.action === action) fn(d.query ?? {}, d.url);
  });

/** Your settings, defaults filled in. Needs `contributes.settings` (no declaration). */
export const getSettings = <T extends Record<string, unknown> = Record<string, unknown>>() =>
  call("atomd.settings.get", undefined) as Promise<T>;

/** Sets one of your settings; rejects an unknown key or a wrong type. Needs `contributes.settings` (no declaration). */
export const setSetting = (key: string, value: unknown) =>
  call("atomd.settings.set", { key, value });

/** The user changed one of your settings in Settings. Needs `contributes.settings` (no declaration). */
export const onSettingsChanged = (fn: (key: string, value: unknown) => void) =>
  host.on<{ key: string; value: unknown }>("atomd.settings.changed", (d) => fn(d.key, d.value));

/** The user opened your spec settings page. Needs `contributes.settingsView`. API 1.27. */
export const onSettingsOpened = (fn: () => void | Promise<void>) =>
  host.on("atomd.settings.opened", () => fn());

/** Asks for text; null when cancelled. Waits for the user (no timeout). Needs `atomd.ui.prompt`. */
export const prompt = (
  title: string,
  opts: { placeholder?: string; value?: string; multiline?: boolean; confirmLabel?: string } = {},
) => call("atomd.ui.prompt", { title, ...opts }, { timeout: 0 });

/** Asks to confirm; false when cancelled. Waits for the user (no timeout). Needs `atomd.ui.confirm`. */
export const confirm = (
  title: string,
  opts: { message?: string; confirmLabel?: string; danger?: boolean } = {},
) => call("atomd.ui.confirm", { title, ...opts }, { timeout: 0 });

/** Lets the user pick one of up to 5000 items (fuzzy filter); its id, null when cancelled. Needs `atomd.ui.pick`. */
export const pick = (items: PickItem[], opts: { title?: string; placeholder?: string } = {}) =>
  call("atomd.ui.pick", { items, ...opts }, { timeout: 0 });

/** A menu of your own, as Obsidian's `Menu`: items added with `addItem`,
 * shown at a press with `showAtMouseEvent` (a panel's `e.pagePosition`) or
 * at a point with `showAtPosition`; drawn by atomd (a sheet on a phone).
 * Items of a `setSection` stay together, separated from the others. Add
 * items to atomd's own menus in manifest.json (`contributes.menus`), not
 * here. Needs `atomd.ui.menu`. API 1.38. */
export class Menu {
  private items: (MenuItem | null)[] = [];
  private hidden: (() => void)[] = [];
  private shown = 0;

  /** Adds an item, set up by `fn`. */
  addItem(fn: (item: MenuItem) => unknown): this {
    const item = new MenuItem();
    fn(item);
    this.items.push(item);
    return this;
  }

  addSeparator(): this {
    this.items.push(null);
    return this;
  }

  /** Shows it where `e` was pressed (`e.pagePosition`), or at the top. */
  showAtMouseEvent(e?: { pagePosition?: { x: number; y: number } } | null): this {
    return this.showAtPosition(e?.pagePosition);
  }

  /** Shows it at `at`, a point of your panel (none: the top of the window). */
  showAtPosition(at?: { x: number; y: number }): this {
    void this.show(at);
    return this;
  }

  /** Closes it, unchosen (showing another menu closes it too). */
  hide(): this {
    this.shown++;
    return this;
  }

  /** `fn` hears it close, chosen or not. */
  onHide(fn: () => void): void {
    this.hidden.push(fn);
  }

  private async show(at?: { x: number; y: number }) {
    const shown = ++this.shown;
    const rows = this.rows();
    const items = rows.map((r, i) => (r ? { id: String(i), ...r.item() } : { separator: true as const }));
    const chosen = await call("atomd.ui.menu", { items, at }, { timeout: 0 }).catch(() => null);
    for (const fn of this.hidden) fn();
    const item = chosen === null || shown !== this.shown ? null : rows[Number(chosen)];
    item?.run();
  }

  /** The items in order: a section's together, each group of items (a
   * section, or loose items between separators) apart from the next. */
  private rows(): (MenuItem | null)[] {
    const groups = new Map<string, MenuItem[]>();
    let loose = 0;
    for (const item of this.items) {
      if (item === null) {
        loose++;
        continue;
      }
      const key = item.section !== undefined ? `s:${item.section}` : `l:${loose}`;
      const group = groups.get(key);
      if (group) group.push(item);
      else groups.set(key, [item]);
    }
    const out: (MenuItem | null)[] = [];
    for (const group of groups.values()) {
      if (out.length) out.push(null);
      out.push(...group);
    }
    return out;
  }
}

/** An item of a {@link Menu}, as Obsidian's `MenuItem`. */
export class MenuItem {
  private title = "";
  private icon?: string;
  private checked?: boolean;
  private disabled = false;
  private warning = false;
  private click?: () => unknown;
  /** @internal */
  section?: string;

  setTitle(title: string): this {
    this.title = title;
    return this;
  }

  setIcon(icon: IconName | string | null): this {
    this.icon = icon ?? undefined;
    return this;
  }

  setChecked(checked: boolean | null): this {
    this.checked = checked ?? undefined;
    return this;
  }

  setDisabled(disabled: boolean): this {
    this.disabled = disabled;
    return this;
  }

  /** In red: an item that destroys something. */
  setWarning(warning: boolean): this {
    this.warning = warning;
    return this;
  }

  /** Keeps it with the other items of `section`. */
  setSection(section: string): this {
    this.section = section;
    return this;
  }

  onClick(fn: () => unknown): this {
    this.click = fn;
    return this;
  }

  /** @internal */
  item() {
    return { label: this.title, icon: this.icon, checked: this.checked, disabled: this.disabled, danger: this.warning };
  }

  /** @internal */
  run() {
    if (!this.disabled) void this.click?.();
  }
}

/** Sets your status bar item, or removes it with null; pressing it sends a "status" view event. Needs `atomd.ui.status`. */
export const setStatus = (text: string | null, opts: { tooltip?: string; icon?: IconName } = {}) =>
  post("atomd.ui.status", text === null ? { text: null } : { text, ...opts });

/** Opens a file, a Markdown one's cursor at a 0-based line or a heading. Needs `atomd.workspace.open`. */
export const openFile = (path: string, at: { line?: number; heading?: string } = {}) =>
  call("atomd.workspace.open", { path, ...at });

/** Moves a file (a note with its own attachments) to the trash, as Delete in atomd. Needs `atomd.vault.delete`, declared by name (a prefix doesn't grant it). */
export const deleteFile = (path: string) => call("atomd.vault.delete", { path });

/** Files or folders were created, modified, deleted or renamed, by anyone
 * (your own changes too), once atomd's index has them. Needs `atomd.vault.files`. */
export const onVaultChanged = (fn: (batch: VaultChanged) => void) =>
  host.on<VaultChanged>("atomd.vault.changed", fn);

/** Replaces the open note's selection (inserts at the cursor when none; lines as Markdown blocks), one undo step. Needs `atomd.editor.replaceSelection`. API 1.2. */
export const replaceSelection = (path: string, text: string) =>
  call("atomd.editor.replaceSelection", { path, text });

// --- Panels (1.11; macOS, Windows, iOS) -------------------------------------
// A view of `kind: "app"` is a TSX app of its own (`panels/`), drawn in
// atomd's window. It and the plugin (this file's side) talk by message.

/** A panel's message to the plugin, with the view and tab it came from. */
export type PanelMessage<T = unknown> = { view: string; leaf: string | null; data: T };

/** The plugin hears its panels. */
export const onPanelMessage = <T = unknown>(fn: (m: PanelMessage<T>) => void) =>
  host.on<PanelMessage<T>>("atomd.panel.message", fn);

/** The plugin tells its panels: all, or those of `view` or in tab `leaf`. */
export const postToPanels = (data: unknown, to: { view?: string; leaf?: string } = {}) =>
  post("atomd.panel.post", { data, ...to });

/** In a panel: what it is (`view`, its tab `leaf`, and the `state` the tab kept). */
export const panelParams = params as HostParams & {
  view: string;
  leaf: string | null;
  state: unknown;
};

/** In a panel: the plugin tells it. */
export const onPluginMessage = <T = unknown>(fn: (data: T) => void) =>
  host.on<{ data: T }>("atomd.panel.message", (m) => fn(m.data));

/** In a panel: tell the plugin. */
export const postToPlugin = (data: unknown) => post("atomd.panel.post", { data });

// --- A panel asking its plugin (serve / connect) -------------------------

type Methods = Record<string, (args: any) => unknown>;
/** What `serve` gives the plugin: `changed()` tells its panels to load again. */
export type Served<M extends Methods> = { readonly methods: M; changed(): void };
/** The plugin's methods as a panel calls them, and `changed`, a `reloadOn` that
 * holds when the plugin says it changed (`resource(load, { reloadOn: [bg.changed] })`). */
export type Connected<M extends Methods> = {
  [K in keyof M]: (...args: Parameters<M[K]> extends [] ? [] : [args: Parameters<M[K]>[0]]) => Promise<Awaited<ReturnType<M[K]>>>;
} & { readonly changed: Reload };

type Ask = { $ask: string; method: string; args?: unknown };
type Answer = { $re: string; result?: unknown; error?: string };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** In the plugin: answers its panels' calls of `methods` (each takes one argument; what it
 * returns, or throws, is the answer). Export it, and a panel types its `connect` by it:
 * `export const api = serve({ counts: () => … })`. Needs `atomd.panel.post`. */
export function serve<M extends Methods>(methods: M): Served<M> {
  onPanelMessage(async ({ view, leaf, data }) => {
    if (!isObject(data) || typeof data.$ask !== "string") return;
    const { $ask, method, args } = data as Ask;
    let answer: Answer;
    try {
      const fn = Object.hasOwn(methods, method) ? methods[method] : undefined;
      if (!fn) throw new Error(`the plugin serves no method ${method}`);
      answer = { $re: $ask, result: (await fn(args)) ?? null };
    } catch (e) {
      answer = { $re: $ask, error: String((e as Error)?.message ?? e) };
    }
    postToPanels(answer, leaf ? { leaf } : { view });
  });
  return { methods, changed: () => void postToPanels({ $changed: true }) };
}

/** In a panel: the plugin's `serve`d methods, typed by it
 * (`connect<typeof import("../App").api>()`). A call rejects with what the method threw, or
 * after `timeout` ms (120 s) unanswered. `answer` stands in for the plugin (previews, tests). */
export function connect<S extends Served<any>>(options: {
  timeout?: number;
  answer?: (method: string, args: unknown) => unknown;
} = {}): Connected<S["methods"]> {
  // Panels of one view hear each other's answers: ids are this panel's.
  const me = Math.random().toString(36).slice(2);
  let seq = 0;
  const waiting = new Map<string, { ok: (v: unknown) => void; fail: (e: Error) => void }>();
  onPluginMessage((m) => {
    if (!isObject(m) || typeof m.$re !== "string") return;
    const w = waiting.get(m.$re);
    if (!w) return;
    waiting.delete(m.$re);
    if (typeof m.error === "string") w.fail(new Error(m.error));
    else w.ok(m.result);
  });
  const ask = (method: string, args: unknown) => {
    if (options.answer) return Promise.resolve().then(() => options.answer!(method, args));
    const id = `${me}:${++seq}`;
    return new Promise((ok, fail) => {
      waiting.set(id, { ok, fail });
      postToPlugin({ $ask: id, method, args } satisfies Ask);
      setTimeout(() => { if (waiting.delete(id)) fail(new Error(`${method}: the plugin didn't answer`)); }, options.timeout ?? 120_000);
    });
  };
  const changed: Reload = { on: "plugin", when: (m) => isObject(m) && isObject(m.data) && m.data.$changed === true };
  return new Proxy({ changed } as Connected<S["methods"]>, {
    get: (target, name) => typeof name !== "string" || name in target ? target[name as never] : (args?: unknown) => ask(name, args),
  });
}

/** The bar at the top of a panel's tab, drawn by atomd as a note's is (API 1.39): crumbs, a status
 * line, buttons. `null` takes it away. From a panel, its own tab by default. Draw no bar of your own:
 * this one follows the theme, the font size and the window's layout. */
export const setHeader = (header: ViewHeader | null, leaf: string | null = panelParams.leaf) =>
  leaf ? call("atomd.view.setHeader", { leaf, header }) : Promise.resolve(null);

/** A crumb or button of the header pressed: its `id`. From a panel, its own tab's by default. */
export const onHeaderPress = (fn: (id: string, leaf: string) => void, leaf: string | null = panelParams.leaf) =>
  host.on<ViewEvent>("atomd.view.event", (e) => {
    if (e.action === "press" && e.leaf && (!leaf || e.leaf === leaf)) fn(e.id, e.leaf);
  });

/** Whiteboard `path`'s nodes and edges, and its `rev` for `applyCanvas` (API 1.42). */
export const readCanvas = (path: string) => call("atomd.canvas.read", { path });

/** Changes whiteboard `path`, all of `ops` or none; refused if it changed since `rev`. An open whiteboard shows them at once, and ⌘Z undoes them (API 1.42). */
export const applyCanvas = (path: string, ops: CanvasOp[], rev?: string) =>
  call("atomd.canvas.apply", rev === undefined ? { path, ops } : { path, ops, rev });

/** Files or a folder dropped on this view's tab from atomd's tree (API 1.41; the view's `drops` in
 * the manifest names what it takes): vault paths, and where in the tab. From a panel, its own tab's. */
export type DropEvent = { kind: "file" | "folder"; paths: string[]; x: number; y: number; leaf: string; view: string };
export const onDrop = (fn: (e: DropEvent) => void, leaf: string | null = panelParams.leaf) =>
  host.on<ViewEvent>("atomd.view.event", (e) => {
    if (e.action !== "drop" || !e.leaf || (leaf && e.leaf !== leaf)) return;
    const v = e.value as unknown as Omit<DropEvent, "leaf" | "view">;
    fn({ ...v, leaf: e.leaf, view: e.view });
  });

/** In a panel in a tab: keep `state` with the tab; the panel reads it back as `panelParams.state`. */
export const keepState = (state: unknown) =>
  panelParams.leaf ? post("atomd.view.setState", { leaf: panelParams.leaf, state }) : undefined;

// --- Plugins calling plugins (API 1.22) ---------------------------------

/** Answers other plugins' calls of the methods in `contributes.api`: each handler gets the
 * call's `args` and the caller's id; what it returns (or throws) is the answer. */
export const expose = (methods: Record<string, (args: any, caller: string) => unknown>) =>
  host.on<{ id: number; caller: string; method: string; args: unknown }>(
    "atomd.plugins.called",
    async ({ id, caller, method, args }) => {
      try {
        const handler = Object.hasOwn(methods, method) ? methods[method] : undefined;
        if (typeof handler !== "function") throw new Error(`no method ${method}`);
        post("atomd.plugins.reply", { id, result: (await handler(args, caller)) ?? null });
      } catch (e: any) {
        post("atomd.plugins.reply", { id, error: String(e?.message ?? e) });
      }
    },
  );

/** Calls `method` of plugin `plugin` (declared as `atomd.plugins.call:<plugin>:<method>` in `capabilities.host`). */
export const callPlugin = <T = unknown>(plugin: string, method: string, args?: unknown, timeout?: number) =>
  call("atomd.plugins.call", { plugin, method, args, timeout }) as Promise<T>;

/** Tells the plugins that hear it of `topic` (one of `contributes.events`). */
export const emit = (topic: string, data?: unknown) =>
  call("atomd.plugins.emit", { topic, data });

/** Hears `topic` of plugin `plugin` (declared as `atomd.plugins.listen:<plugin>:<topic>` in `capabilities.host`). */
export const onPluginEvent = <T = unknown>(plugin: string, topic: string, fn: (data: T) => void) =>
  host.on<{ plugin: string; topic: string; data: T }>("atomd.plugins.event", (e) => {
    if (e.plugin === plugin && e.topic === topic) fn(e.data);
  });

/** The plugins named in its exact call or listen grants: installed, on, and what they offer this one. */
export const listPlugins = () =>
  call("atomd.plugins.list", undefined);

// --- In the editor as it happens (API 1.24) -------------------------------

/** One change of `transaction`: `from`..`to` (an insertion at `from` without `to`) becomes `text`. */
export type Change = HostCalls["atomd.editor.transaction"]["data"]["changes"][number];

/** Changes the open note `path` in one undo step. Positions are of `version` (moved through the edits
 * made since; `ERR_STALE` when the text they were in is gone), or of now without it. */
export const transaction = (path: string, changes: Change[], opts: { version?: number; selection?: { from: number; to?: number } } = {}) =>
  call("atomd.editor.transaction", { path, changes, ...opts });

/** What was pasted (or dropped) into the open note, held for this plugin (`contributes.editorPaste`). */
export type Paste = { seq: number; kind: "paste" | "drop"; path: string; text: string; from: number; to: number; version: number };

/** Takes the pastes `contributes.editorPaste` matches. The handler answers within a second, or the paste goes
 * in as pasted: a string goes in instead, `true` means it put in what it wanted itself, nothing lets it in. */
export const onPaste = (fn: (p: Paste) => string | boolean | void | Promise<string | boolean | void>) =>
  host.on<Paste>("atomd.editor.paste", async (p) => {
    let answer: string | boolean | void = undefined;
    try {
      answer = await fn(p);
    } finally {
      call("atomd.editor.paste", {
        seq: p.seq,
        text: typeof answer === "string" ? answer : null,
        handled: answer === true,
      }).catch(() => {});
    }
  });

/** Files pasted, dropped or picked into a note, already saved and linked there (`contributes.attachments`). */
export type AttachmentAdded = {
  note: string;
  files: { path: string; name: string; mime: string; size: number }[];
  source: "paste" | "drop" | "pick";
};

/** Hears of the files added to notes (`contributes.attachments`, API 1.67). Nothing waits for the handler: change
 * where their links lead with `relink`. */
export const onAttachment = (fn: (e: AttachmentAdded) => void | Promise<void>) =>
  host.on<AttachmentAdded>("atomd.attachment.added", fn);

/** In note `path`, the links, images and embeds that lead to `from` (a vault path or an http(s) address) lead to
 * `to` instead: another file of the vault, or a web address (API 1.67). */
export const relink = (path: string, from: string, to: string) => call("atomd.vault.relink", { path, from, to });

/** Hears Save (⌘S) first (`contributes.willSave`): the note is saved once the handler is done, or after a second. */
export const onWillSave = (fn: (e: { seq: number; path: string; version: number }) => void | Promise<void>) =>
  host.on<{ seq: number; path: string; version: number }>("atomd.editor.willSave", async (e) => {
    try {
      await fn(e);
    } finally {
      call("atomd.editor.willSave", { seq: e.seq }).catch(() => {});
    }
  });

// --- Voice (API 1.45) --------------------------------------------------------

/** A voice error's code (`ERR_NO_MODEL`, `ERR_MIC_BUSY`…), from its message. */
export const voiceErrorCode = (e: unknown): string | null =>
  /^(ERR_[A-Z_]+):/.exec(String((e as Error)?.message ?? e))?.[1] ?? null;

/** The speech models of Settings → AI and the system's recognizer. Needs `atomd.voice.models`. */
export const voiceModels = () => call("atomd.voice.models", undefined);

/** An audio file to text: `from` a file of your folder, or `path` one of the vault (with
 * `atomd.vault.read`). Waits for the provider (no timeout). Needs `atomd.voice.transcribe`. */
export const transcribe = (audio: { from: string } | { path: string }, opts: { model?: string; lang?: string; timestamps?: boolean; prompt?: string } = {}) =>
  call("atomd.voice.transcribe", { ...audio, ...opts }, { timeout: 0 });

/** Speech under way: `done` resolves when it ends (`reason` says how). */
export type Speech = { id: number; done: Promise<VoiceEnded>; stop(): Promise<void> };

/** Says `text` aloud. Needs `atomd.voice.speak` and `atomd.voice.stop`. */
export async function speak(text: string, opts: { model?: string; voice?: string; rate?: number } = {}): Promise<Speech> {
  let off: () => void = () => {};
  const ended = new Map<number, VoiceEnded>();
  let settle: ((e: VoiceEnded) => void) | null = null;
  let id = -1;
  off = host.on<VoiceEnded>("atomd.voice.ended", (e) => {
    if (e.id === undefined) return;
    if (e.id === id && settle) { off(); settle(e); } else ended.set(e.id, e);
  });
  const answer = (await call("atomd.voice.speak", { text, ...opts }, { timeout: 0 })) as { id: number };
  id = answer.id;
  const done = new Promise<VoiceEnded>((resolve) => {
    const early = ended.get(id);
    if (early) { off(); resolve(early); } else settle = resolve;
  });
  return { id, done, stop: async () => { await call("atomd.voice.stop", { id }); } };
}

/** Says `text` into `to`, a file of your folder (its extension the format). Needs `atomd.voice.speak`. */
export const speakToFile = (text: string, to: string, opts: { model?: string; voice?: string; rate?: number } = {}) =>
  call("atomd.voice.speak", { text, to, ...opts }, { timeout: 0 }) as Promise<{ path: string; size: number }>;

/** A microphone session: what is heard as it comes, the transcript at `stop()`. */
export type Listening = {
  session: number;
  model: string;
  /** What was said so far, whole (not final). */
  onPartial(fn: (text: string) => void): Listening;
  /** A part that won't change any more. */
  onFinal(fn: (segment: TranscriptSegment) => void): Listening;
  /** It ended: stopped, cancelled, at `maxMs`, of itself, or failed. */
  onEnded(fn: (e: VoiceEnded) => void): Listening;
  /** Stops listening; the transcript once the last of it is recognized. */
  stop(): Promise<Transcript>;
  /** Stops now, dropping what was not reported. */
  cancel(): Promise<void>;
};

/** Listens through the microphone (the system asks the user the first time). One session has it
 * at a time (`ERR_MIC_BUSY`). Needs `atomd.voice.listen.start`, `.stop` and `.cancel`. */
export async function listen(opts: { model?: string; lang?: string; partial?: boolean; maxMs?: number } = {}): Promise<Listening> {
  const partial: ((t: string) => void)[] = [], final: ((s: TranscriptSegment) => void)[] = [], ended: ((e: VoiceEnded) => void)[] = [];
  let session = -1;
  const early: [string, any][] = [];
  const route = (name: string, e: any) => {
    if (session < 0) { early.push([name, e]); return; }
    if (e.session !== session) return;
    if (name === "partial") partial.forEach((f) => f(e.text));
    else if (name === "final") final.forEach((f) => f(e.segment));
    else { offs.forEach((off) => off()); ended.forEach((f) => f(e)); }
  };
  const offs = [
    host.on<any>("atomd.voice.partial", (e) => route("partial", e)),
    host.on<any>("atomd.voice.final", (e) => route("final", e)),
    host.on<VoiceEnded>("atomd.voice.ended", (e) => route("ended", e)),
  ];
  let started: { session: number; model: string };
  try {
    started = await call("atomd.voice.listen.start", opts);
  } catch (e) {
    offs.forEach((off) => off());
    throw e;
  }
  session = started.session;
  const self: Listening = {
    session, model: started.model,
    onPartial(fn) { partial.push(fn); return self; },
    onFinal(fn) { final.push(fn); return self; },
    onEnded(fn) { ended.push(fn); return self; },
    stop: () => call("atomd.voice.listen.stop", { session }, { timeout: 0 }) as Promise<Transcript>,
    cancel: async () => { await call("atomd.voice.listen.cancel", { session }); },
  };
  // Events that came before the answer, once the caller had a turn to listen.
  setTimeout(() => early.splice(0).forEach(([n, e]) => route(n, e)), 0);
  return self;
}

// --- Recordings (API 1.48) ----------------------------------------------------

/** A recording: its text as it comes, how it goes, the transcript and audio at `stop()`. */
export type Recording = {
  session: number;
  model: string;
  source: RecordSource;
  /** What is being said now, whole (not final). */
  onPartial(fn: (text: string) => void): Recording;
  /** A part that won't change any more; `endMs` is where it ends in the recording. */
  onFinal(fn: (segment: TranscriptSegment) => void): Recording;
  /** State, time and loudness, at most 4 times a second. */
  onStatus(fn: (status: RecordStatus) => void): Recording;
  /** It ended: stopped (by it or the user in the status bar), cancelled, at `maxMs`, or failed. */
  onEnded(fn: (e: VoiceEnded) => void): Recording;
  pause(): Promise<void>;
  resume(): Promise<void>;
  /** Ends it: the transcript once the last of it is recognized; with `to` (an `.m4a` of your folder) the audio is kept there, else deleted. */
  stop(opts?: { to?: string }): Promise<Recorded>;
  /** Ends it now, the audio deleted. */
  cancel(): Promise<void>;
};

/** What this device records: `mic`, and on macOS 14.2+ `system` and `both`. Needs `atomd.voice.record.sources`. */
export const recordSources = () => call("atomd.voice.record.sources", undefined) as Promise<RecordSource[]>;

/** Records for long, written down as it goes. `system` and `both` record other apps' sound: atomd asks the
 * user first, once. One recording in the app (`ERR_MIC_BUSY`). `model: "none"` only records.
 * Needs `atomd.voice.record.*`. */
export async function record(opts: { source?: RecordSource; model?: string; lang?: string; maxMs?: number } = {}): Promise<Recording> {
  const partial: ((t: string) => void)[] = [], final: ((s: TranscriptSegment) => void)[] = [];
  const status: ((s: RecordStatus) => void)[] = [], ended: ((e: VoiceEnded) => void)[] = [];
  let session = -1;
  const early: [string, any][] = [];
  const route = (name: string, e: any) => {
    if (session < 0) { early.push([name, e]); return; }
    if (e.session !== session) return;
    if (name === "partial") partial.forEach((f) => f(e.text));
    else if (name === "final") final.forEach((f) => f(e.segment));
    else if (name === "status") status.forEach((f) => f(e));
    else { offs.forEach((off) => off()); ended.forEach((f) => f(e)); }
  };
  const offs = [
    host.on<any>("atomd.voice.partial", (e) => route("partial", e)),
    host.on<any>("atomd.voice.final", (e) => route("final", e)),
    host.on<RecordStatus>("atomd.voice.record.status", (e) => route("status", e)),
    host.on<VoiceEnded>("atomd.voice.ended", (e) => route("ended", e)),
  ];
  let started: { session: number; model: string; source: RecordSource };
  try {
    // The user may be asked first: no time limit.
    started = await call("atomd.voice.record.start", opts, { timeout: 0 });
  } catch (e) {
    offs.forEach((off) => off());
    throw e;
  }
  session = started.session;
  const self: Recording = {
    session, model: started.model, source: started.source,
    onPartial(fn) { partial.push(fn); return self; },
    onFinal(fn) { final.push(fn); return self; },
    onStatus(fn) { status.push(fn); return self; },
    onEnded(fn) { ended.push(fn); return self; },
    pause: async () => { await call("atomd.voice.record.pause", { session }); },
    resume: async () => { await call("atomd.voice.record.resume", { session }); },
    stop: (o = {}) => call("atomd.voice.record.stop", { session, ...o }, { timeout: 0 }) as Promise<Recorded>,
    cancel: async () => { await call("atomd.voice.record.cancel", { session }); },
  };
  setTimeout(() => early.splice(0).forEach(([n, e]) => route(n, e)), 0);
  return self;
}

/** A recording of yours left when atomd ended, kept in `recordings/` of your folder. */
export const onRecordingRecovered = (fn: (e: { path: string; size: number }) => void) =>
  host.on<{ path: string; size: number }>("atomd.voice.record.recovered", fn);

// --- AI chat (API 1.50) -------------------------------------------------------

/** The user's AI models that chat (Settings → AI). Needs `atomd.ai.*`. */
export const aiModels = () => call("atomd.ai.models", undefined) as Promise<AiModel[]>;

type ChatOptions = { model?: string; maxTokens?: number; temperature?: number; json?: boolean };

/** Sends `messages` to a model of the user's (`model`, or the first) and waits for its whole reply.
 * The key stays in atomd. `json: true` asks for a JSON object. Needs `atomd.ai.*`. */
export const chat = (messages: ChatMessage[], opts: ChatOptions = {}) =>
  call("atomd.ai.chat", { messages, ...opts }, { timeout: 0 }) as Promise<ChatReply>;

/** A reply on its way: `onText` gets each piece; `done` the whole of it; `cancel()` stops it. */
export type ChatStream = { id: number; done: Promise<ChatReply>; cancel(): Promise<void> };

/** Like `chat`, the reply passed on as it is written. */
export async function chatStream(messages: ChatMessage[], onText: (piece: string) => void, opts: ChatOptions = {}): Promise<ChatStream> {
  let id = -1;
  const early: [string, any][] = [];
  let finish!: (r: ChatReply) => void, fail!: (e: unknown) => void;
  const done = new Promise<ChatReply>((y, n) => { finish = y; fail = n; });
  const route = (name: string, e: any) => {
    if (id < 0) { early.push([name, e]); return; }
    if (e.id !== id) return;
    if (name === "delta") { onText(e.text); return; }
    offs.forEach((off) => off());
    if (e.error) fail(Object.assign(new Error(e.error.message), { code: e.error.code }));
    else finish({ text: e.text, model: e.model, usage: e.usage });
  };
  const offs = [
    host.on<any>("atomd.ai.delta", (e) => route("delta", e)),
    host.on<any>("atomd.ai.done", (e) => route("done", e)),
  ];
  try {
    id = ((await call("atomd.ai.chat", { messages, ...opts, stream: true })) as { id: number }).id;
  } catch (e) {
    offs.forEach((off) => off());
    throw e;
  }
  early.splice(0).forEach(([n, e]) => route(n, e));
  return { id, done, cancel: async () => { await call("atomd.ai.cancel", { id }); } };
}

// --- Apps using audio (API 1.51) -------------------------------------------------

/** The other apps using audio now: taking `input` (a microphone) or playing `output`. One doing both
 * for a while is most likely a call. Empty where atomd can't tell. Needs `atomd.audio.apps`. */
export const audioApps = () => call("atomd.audio.apps", undefined) as Promise<AudioApp[]>;

/** The other apps using audio, or what they do, changed (looked at every 2 s). Needs `atomd.audio.apps`. */
export const onAudioChanged = (fn: (apps: AudioApp[]) => void) =>
  host.on<{ apps: AudioApp[] }>("atomd.audio.changed", (e) => fn(e.apps));

// --- Extending atomd's agent (API 1.56; pi's extensions) ----------------------

/** What a tool, hook or command of atomd's agent is run for: its chat, and whether atomd stopped waiting. */
export type AgentContext = { chat: string; signal: { cancelled: boolean } };
/** A tool's run: `update` shows what it has done so far on its card. */
export type AgentToolContext = AgentContext & { toolCallId: string; update(partial: Partial<AgentToolResult> | string): void };
type AgentToolFn = (args: any, ctx: AgentToolContext) => AgentToolResult | string | Promise<AgentToolResult | string>;
/** A reply of a model of `contributes.agentProviders`: `stream` shows its pieces as they come. */
export type AgentProviderContext = AgentContext & { stream(piece: AgentStreamPiece): void };
type AgentProviderFn = (
  request: AgentHooks["provider"]["data"],
  ctx: AgentProviderContext,
) => AgentHooks["provider"]["result"] | void | Promise<AgentHooks["provider"]["result"] | void>;

const agentToolFns: Record<string, AgentToolFn> = {};
const agentHookFns: Record<string, (data: any, ctx: AgentContext) => unknown> = {};
const agentCommandFns: Record<string, (args: string, ctx: AgentContext) => unknown> = {};
const agentProviderFns: Record<string, AgentProviderFn> = {};
const agentEventFns: Record<string, ((data: any, chat: string) => void)[]> = {};
const mentionFns: Record<string, MentionSource> = {};
const agentRunning = new Map<number, { cancelled: boolean }>();
let agentListening = false;

function agentListen() {
  if (agentListening) return;
  agentListening = true;
  host.on<{ id: number; chat: string; hook: string; data: any }>("atomd.agent.hook", async ({ id, chat, hook, data }) => {
    const signal = { cancelled: false };
    agentRunning.set(id, signal);
    try {
      let result: unknown = null;
      if (hook === "tool") {
        const fn = Object.hasOwn(agentToolFns, data.name) ? agentToolFns[data.name] : undefined;
        if (!fn) throw new Error(`no tool ${data.name}`);
        const update = (partial: Partial<AgentToolResult> | string) =>
          post("atomd.agent.toolUpdate", { id, partial: (typeof partial === "string" ? { content: partial } : partial) as AgentToolResult });
        result = await fn(data.args, { chat, signal, toolCallId: data.toolCallId, update });
      } else if (hook === "provider") {
        const fn = Object.hasOwn(agentProviderFns, data.provider) ? agentProviderFns[data.provider] : undefined;
        if (!fn) throw new Error(`no provider ${data.provider}`);
        const stream = (piece: AgentStreamPiece) => post("atomd.agent.toolUpdate", { id, partial: piece as any });
        result = await fn(data, { chat, signal, stream });
      } else if (hook === "mention_search" || hook === "mention_resolve") {
        const src = Object.hasOwn(mentionFns, data.source) ? mentionFns[data.source] : undefined;
        if (!src) throw new Error(`no mention source ${data.source}`);
        result = hook === "mention_search" ? await src.search(data.query, { chat, signal }) : await src.resolve(data.id, { chat, signal });
      } else if (hook === "command") {
        const fn = Object.hasOwn(agentCommandFns, data.name) ? agentCommandFns[data.name] : undefined;
        if (!fn) throw new Error(`no command /${data.name}`);
        await fn(data.args, { chat, signal });
      } else if (Object.hasOwn(agentHookFns, hook)) {
        result = await agentHookFns[hook](data, { chat, signal });
      }
      if (!signal.cancelled) post("atomd.agent.hookReply", { id, result: result ?? null });
    } catch (e: any) {
      if (!signal.cancelled) post("atomd.agent.hookReply", { id, error: String(e?.message ?? e) });
    } finally {
      agentRunning.delete(id);
    }
  });
  host.on<{ id: number }>("atomd.agent.hookCancel", ({ id }) => {
    const s = agentRunning.get(id);
    if (s) s.cancelled = true;
  });
  host.on<{ chat: string; event: string; data: any }>("atomd.agent.event", ({ chat, event, data }) => {
    for (const fn of agentEventFns[event] ?? []) fn(data, chat);
  });
}

/** Runs the tools of `contributes.agentTools`, by name (pi's `registerTool` `execute`): what a tool
 * returns the model reads (a string, or `{content, isError?, details?, terminate?}`); what it throws is
 * an error the model reads. */
export function agentTools(tools: Record<string, AgentToolFn>) {
  Object.assign(agentToolFns, tools);
  agentListen();
}

/** Answers hook `hook` of `contributes.agentHooks` (pi's `pi.on(event, handler)` for the events that
 * change something): return nothing to change nothing. atomd waits 10 s, then goes on without it. */
export function onAgentHook<K extends Exclude<keyof AgentHooks, "tool" | "command" | "provider" | "mention_search" | "mention_resolve">>(
  hook: K,
  fn: (data: AgentHooks[K]["data"], ctx: AgentContext) => AgentHooks[K]["result"] | void | Promise<AgentHooks[K]["result"] | void>,
) {
  agentHookFns[hook] = fn;
  agentListen();
}

/** Hears `event` of `contributes.agentHooks` (`agent_start`, `turn_end`, `tool_execution_end`…). */
export function onAgentEvent<K extends keyof AgentEvents>(event: K, fn: (data: AgentEvents[K], chat: string) => void) {
  (agentEventFns[event] ??= []).push(fn);
  agentListen();
}

/** Answers `/name` of `contributes.agentCommands` typed in a chat with atomd's agent (pi's
 * `registerCommand`): `args` is what follows the name. */
export function onAgentCommand(name: string, fn: (args: string, ctx: AgentContext) => unknown) {
  agentCommandFns[name] = fn;
  agentListen();
}

/** A source of the chat's `@` (`contributes.mentions`): `search` gives the menu's items for what is typed
 * after `@` (`""` at first; 20 at most, asked as typing rests, 2 s to answer); `resolve` says what a picked
 * item is when the message goes (10 s), for whichever agent answers. */
export type MentionSource = {
  search: (query: string, ctx: AgentContext) => MentionItem[] | Promise<MentionItem[]>;
  resolve: (id: string, ctx: AgentContext) => MentionContent | Promise<MentionContent>;
};

/** Answers `@` source `id` of `contributes.mentions`. */
export function onMention(id: string, source: MentionSource) {
  mentionFns[id] = source;
  agentListen();
}

/** Sends `text` to chat `chat` as the user's message (pi's `sendUserMessage`): it starts the agent,
 * or waits for its next turn while it works. Needs `atomd.agent.send`. */
export const agentSend = (chat: string, text: string, deliverAs?: "steer" | "followUp") =>
  call("atomd.agent.send", { chat, text, deliverAs });

/** The tools atomd's agent may have in chat `chat`, and those on. Needs `atomd.agent.tools`. */
export const agentToolList = (chat: string) =>
  call("atomd.agent.tools", { chat }) as Promise<{ all: AgentToolInfo[]; active: string[] }>;

/** Turns on only `tools` in chat `chat` from its next run (pi's `setActiveTools`). Needs `atomd.agent.setActiveTools`. */
export const setActiveAgentTools = (chat: string, tools: string[]) =>
  call("atomd.agent.setActiveTools", { chat, tools });

/** Writes the replies of provider `provider`'s models (`contributes.agentProviders`; pi's
 * `registerProvider` with its own `streamSimple`): `request` holds the conversation and the tools;
 * `ctx.stream` each piece as it comes (`{text}`, `{thinking}`, `{toolCall}`, `{toolArgs}`). Return
 * `{content, usage?, stop?}`, or nothing: the reply is then what was streamed. */
export function onAgentProvider(provider: string, fn: AgentProviderFn) {
  agentProviderFns[provider] = fn;
  agentListen();
}

/** Keeps `data` with chat `chat` (pi's `appendEntry`): never sent to the model; read back with
 * `agentEntries`. */
export const appendAgentEntry = (chat: string, customType: string, data?: unknown) =>
  call("atomd.agent.appendEntry", { chat, customType, data });

/** The entries this plugin kept with chat `chat` (the latest 1000), of `customType` when given. */
export const agentEntries = (chat: string, customType?: string) =>
  call("atomd.agent.entries", { chat, customType }) as Promise<AgentEntry[]>;

/** The models atomd's agent may use, and the one it uses. Needs `atomd.agent.models`. */
export const agentModels = () =>
  call("atomd.agent.models", undefined) as Promise<{ all: AgentModelInfo[]; current: string | null }>;

/** The model atomd's agent uses from its next run (pi's `setModel`; null: the first). Needs
 * `atomd.agent.setModel`. */
export const setAgentModel = (model: string | null) => call("atomd.agent.setModel", { model });
