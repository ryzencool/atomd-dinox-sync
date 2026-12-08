// Typed helpers for atomd's plugin API 1 (https://app.dinoai.fun/docs/atomd/dev/reference/host-api/).
// Copy this file, atomd-api.d.ts and atomd-icons.d.ts into your plugin.
import { host, platform } from "nsh";
import type { Edit, HostCalls, HostParams, HostPosts, IconName, NoteRef, PickItem, SetTask, TasksQuery, MarginCard, ViewHeader, CanvasOp, Transcript, TranscriptSegment, VoiceEnded } from "./atomd-api";
export type { CommandInfo, Edit, HostParams, IconName, Metadata, Note, NoteInfo, NoteRef, NoteWithHash, PickItem, SetTask, Task, TasksQuery, Transcript, TranscriptSegment, VoiceEnded, VoiceModel } from "./atomd-api";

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
 * From an `editorKey` (API 1.24): the `key` pressed and where the cursor was, `editor`. */
export type CommandContext = {
  path: string | null;
  selection?: string;
  menu?: "editor" | "file" | "files" | "tab";
  paths?: string[];
  fileCount?: number;
  leaf?: string;
  key?: string;
  editor?: { from: number; to: number; version: number };
};

export type Tone = "muted" | "faint" | "danger" | "accent";

export type Element =
  | { type: "column" | "row"; children: Element[]; gap?: number; justify?: "start" | "center" | "end" | "between" }
  | { type: "card" | "bubble" | "composer"; children: Element[] }
  | {
      type: "text"; text: string; tone?: Tone; size?: "xs" | "sm" | "lg";
      weight?: "medium" | "semibold"; mono?: boolean; strike?: boolean; center?: boolean;
    }
  | { type: "icon"; name: IconName; size?: number; tone?: Tone }
  | { type: "chip"; text: string; icon?: IconName }
  | { type: "status"; text: string }
  | { type: "empty"; icon?: IconName; title: string; text?: string }
  | { type: "diff"; before: string; after: string }
  | { type: "divider" }
  | { type: "button"; id: string; label: string; variant?: "primary"; submits?: string }
  | { type: "icon_button"; id: string; icon: IconName; label: string; variant?: "round" }
  | { type: "input"; id: string; placeholder?: string; multiline?: boolean; autofocus?: boolean };

export type SidebarContent = {
  actions?: { id: string; icon: IconName; label: string }[];
  body?: Element[];
  footer?: Element[];
  follow?: boolean;
};

/** `key` names the code block or file embed when `view` is "block". */
export type ViewEvent = {
  view: string; id: string; action: "press" | "submit" | "change" | "select" | "drop"; value: string | null; key?: string; leaf?: string;
  /** In a margin (`view` is `margin:<id>`): the card, and the note beside it. */
  card?: string; path?: string;
};

/** A change to a note on disk; `from` is a rename's old path. */
export type VaultChange =
  | { kind: "created" | "modified" | "deleted"; path: string }
  | { kind: "renamed"; path: string; from: string };

/** A code block atomd asks you to draw: `key` names it (note, language, source, place). */
export type CodeBlock = { key: string; language: string; source: string; path: string };

export const params = host.params as HostParams;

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
let locale = params.locale ?? "en";

/** The app's language or theme changed. */
export const onAppChanged = (listener: (app: AppState) => void) =>
  host.on<AppState>("atomd.app.changed", listener);

onAppChanged((app) => { locale = app.locale; });

/** Looks up a message in the packaged i18n catalogs and substitutes %{name} variables. */
export function t(key: string, vars?: Record<string, string | number>): string {
  const catalogs = params.i18n ?? {};
  const order = [locale, locale.split("-")[0], "en", ...Object.keys(catalogs).sort()];
  for (const tag of order) {
    const catalog = catalogs[tag];
    if (catalog && Object.prototype.hasOwnProperty.call(catalog, key)) {
      return catalog[key].replace(/%\{([^}]+)\}/g, (placeholder, name: string) =>
        vars && Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : placeholder);
    }
  }
  return key;
}

/** The open note as in the editor (unsaved typing included), or null. Needs `atomd.note.read`. */
export const readNote = () => call("atomd.note.read", undefined);

/** Replaces each `find` (which must occur once) with `replace`, as one undo step. Needs `atomd.note.applyEdits`. */
export const applyEdits = (path: string, edits: Edit[]) =>
  call("atomd.note.applyEdits", { path, edits });

/** Replaces what the sidebar shows. Needs `atomd.ui.render`. */
export const renderSidebar = (content: SidebarContent) =>
  post("atomd.ui.render", { view: "sidebar", content });

/** Shows a toast. Needs `atomd.ui.notify`. */
export const notify = (message: string) => post("atomd.ui.notify", { message });

/** The notes under `folder` (vault-relative; default the whole vault), by path. Needs `atomd.vault.list`. */
export const listNotes = (folder?: string) =>
  call("atomd.vault.list", folder === undefined ? {} : { folder });

/** Any note by its vault-relative path (the open one as in the editor). Needs `atomd.vault.read`. */
export const readNoteAt = (path: string) =>
  call("atomd.vault.read", { path });

/** Makes a note (and its folders); rejects if it exists. Needs `atomd.vault.create`. */
export const createNote = (path: string, markdown: string) =>
  call("atomd.vault.create", { path, markdown });

/** `applyEdits` for any note, open or not. Needs `atomd.vault.modify`. */
export const modifyNote = (path: string, edits: Edit[]) =>
  call("atomd.vault.modify", { path, edits });

/** Replaces a note using its read hash, retrying a concurrent edit up to three times. */
export async function process(path: string, fn: (text: string) => string): Promise<{ hash: string }> {
  for (let retries = 0; ; retries++) {
    const note = await readNoteAt(path);
    const markdown = fn(note.markdown);
    try {
      return await call("atomd.vault.modify", {
        path, text: markdown, ifHash: note.hash,
      });
    } catch (error) {
      if (!String(error).includes("ERR_CONFLICT") || retries === 3) throw error;
    }
  }
}

/** Moves a note and the links to it (`updated`: the notes changed); rejects if `to` exists. Needs `atomd.vault.rename`. */
export const renameNote = (from: string, to: string) =>
  call("atomd.vault.rename", { from, to });

/** A note's front matter, headings, links, tags and tasks. Needs `atomd.metadata.get`. */
export const getMetadata = (path: string) => call("atomd.metadata.get", { path });

/** Queries saved tasks in the vault index. Needs atomd.metadata.get (API 1.28). */
export const queryTasks = (query: Omit<TasksQuery, "rows"> = {}) =>
  call("atomd.metadata.query", { ...query, rows: "tasks" });

/** Updates a task in one edit. Declare atomd.metadata.setTask by name (API 1.28). */
export const setTask = (task: SetTask) => call("atomd.metadata.setTask", task);

/** atomd's commands and the on plugins'. Needs atomd.commands.list (API 1.29). */
export const listCommands = () => call("atomd.commands.list", undefined);

/** Runs a command (`atomd:new-note`, `<plugin>:<command>`); false when its
 * `when` doesn't hold. Declare atomd.commands.run by name (API 1.29). */
export const runCommand = (id: string) => call("atomd.commands.run", { id });

/** The notes linking to a note. Needs `atomd.metadata.backlinks`. */
export const getBacklinks = (path: string) =>
  call("atomd.metadata.backlinks", { path });

/** Inserts at the open note's cursor (lines as Markdown blocks), one undo step. Needs `atomd.editor.insert`. */
export const insertAtCursor = (path: string, text: string) =>
  call("atomd.editor.insert", { path, text });

/** The open note's text changed in the editor, 500 ms after edits stop (needs `atomd.note.read`). */
export const onNoteEdited = (fn: (note: NoteRef) => void) =>
  host.on<{ note: NoteRef }>("atomd.note.edited", (d) => fn(d.note));

/** At start and whenever the open note changes (needs `atomd.note.read`). */
export const onNoteChanged = (fn: (note: NoteRef | null) => void) =>
  host.on<{ note: NoteRef | null }>("atomd.note.changed", (d) => fn(d.note));

/** The user pressed a button or submitted an input of one of your views. */
export const onViewEvent = (fn: (e: ViewEvent) => void) => host.on<ViewEvent>("atomd.view.event", fn);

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

/** Opens a note, the cursor at a 0-based line or a heading. Needs `atomd.workspace.open`. */
export const openNote = (path: string, at: { line?: number; heading?: string } = {}) =>
  call("atomd.workspace.open", { path, ...at });

/** Moves a note (and its own attachments) to the trash, as Delete in atomd. Needs `atomd.vault.delete`, declared by name (a prefix doesn't grant it). API 1.2. */
export const deleteNote = (path: string) => call("atomd.vault.delete", { path });

/** A note was created, modified (saved), deleted or renamed on disk, by anyone (your own changes too). Needs `atomd.vault.list`. API 1.2. */
export const onVaultChanged = (fn: (change: VaultChange) => void) =>
  host.on<VaultChange>("atomd.vault.changed", fn);

/** Replaces the open note's selection (inserts at the cursor when none; lines as Markdown blocks), one undo step. Needs `atomd.editor.replaceSelection`. API 1.2. */
export const replaceSelection = (path: string, text: string) =>
  call("atomd.editor.replaceSelection", { path, text });

/**
 * Draws the code blocks of `language` (one of `contributes.codeBlocks` in manifest.json): `draw`
 * returns the elements shown in place of the code, posted with `atomd.ui.block`. A block's buttons
 * and inputs send view events with `view: "block"` and its `key`. Needs `atomd.ui.block`. API 1.2.
 */
export const onRenderCodeBlock = (
  language: string,
  draw: (block: CodeBlock) => Element[] | Promise<Element[]>,
) =>
  host.on<CodeBlock>("atomd.codeblock.render", async (block) => {
    if (block.language !== language.toLowerCase()) return;
    const body = await draw(block);
    post("atomd.ui.block", { key: block.key, body });
  });

/** Draws a file embed with `contributes.embeds`. API 1.27. */
export const onEmbed = (
  fn: (embed: { path: string; subpath: string | null; note: string }) => Element[] | Promise<Element[]>,
) =>
  host.on<{ key: string; path: string; subpath: string | null; note: string }>(
    "atomd.embed.render",
    async ({ key, path, subpath, note }) => {
      const body = await fn({ path, subpath, note });
      post("atomd.ui.block", { key, body });
    },
  );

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

/** Cards beside the open note `path` in margin `margin` (`contributes.margins`; API 1.40), each
 * level with its anchor `from..to`, which moves with the edits since `version`. `[]` clears it. */
/** Whiteboard `path`'s nodes and edges, and its `rev` for `applyCanvas` (API 1.42). */
export const readCanvas = (path: string) => call("atomd.canvas.read", { path });

/** Changes whiteboard `path`, all of `ops` or none; refused if it changed since `rev`. An open whiteboard shows them at once, and ⌘Z undoes them (API 1.42). */
export const applyCanvas = (path: string, ops: CanvasOp[], rev?: string) =>
  call("atomd.canvas.apply", rev === undefined ? { path, ops } : { path, ops, rev });

export const setMargin = (path: string, margin: string, version: number, cards: MarginCard[]) =>
  call("atomd.editor.setMargin", { path, margin, version, cards });

/** Events of margin `margin`'s cards: a card pressed (`action` `select`, `id` the card's), a button of
 * its head or an element of its body (`press`, `change`, `submit`, `id` the element's). Each names
 * its `card` and the note's `path`. */
export const onMarginEvent = (margin: string, fn: (e: ViewEvent & { card: string; path: string }) => void) =>
  host.on<ViewEvent>("atomd.view.event", (e) => {
    if (e.view === `margin:${margin}` && e.card && e.path) fn(e as ViewEvent & { card: string; path: string });
  });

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

/** Hears Save (⌘S) first (`contributes.willSave`): the note is saved once the handler is done, or after a second. */
export const onWillSave = (fn: (e: { seq: number; path: string; version: number }) => void | Promise<void>) =>
  host.on<{ seq: number; path: string; version: number }>("atomd.editor.willSave", async (e) => {
    try {
      await fn(e);
    } finally {
      call("atomd.editor.willSave", { seq: e.seq }).catch(() => {});
    }
  });

/** A preview of a link: elements as a sidebar's, under a title. */
export type LinkPreview = { title?: string; body: unknown[] };

/** Previews the links `contributes.linkPreview` matches, in the card hovering one shows. The handler gives
 * the preview, or nothing for none. */
export const onLinkPreview = (fn: (e: { href: string; path: string }) => LinkPreview | null | void | Promise<LinkPreview | null | void>) =>
  host.on<{ seq: number; href: string; path: string }>("atomd.link.preview", async (e) => {
    let preview: LinkPreview | null | void = null;
    try {
      preview = await fn({ href: e.href, path: e.path });
    } finally {
      call("atomd.link.preview", { seq: e.seq, title: preview?.title ?? null, body: preview?.body ?? null }).catch(() => {});
    }
  });

// --- Voice (API 1.45) --------------------------------------------------------

/** A voice error's code (`ERR_NO_MODEL`, `ERR_MIC_BUSY`…), from its message. */
export const voiceErrorCode = (e: unknown): string | null =>
  /^(ERR_[A-Z_]+):/.exec(String((e as Error)?.message ?? e))?.[1] ?? null;

/** The speech models of Settings → AI and the system's recognizer. Needs `atomd.voice.models`. */
export const voiceModels = () => call("atomd.voice.models", undefined);

/** An audio file to text: `from` a file of your folder, or `path` one of the vault (with
 * `atomd.vault.readBinary`). Waits for the provider (no timeout). Needs `atomd.voice.transcribe`. */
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
