// An in-memory atomd for tests that open the plugin with nsh/test, and
// screens a test uses as a person would: by the words they read.
import { Buffer } from "buffer";
import type { App, HostOptions } from "nsh/test";
import type { Condition, FileBody, FileRow, HostCalls, HostPosts, Metadata, UiElement, UiSpec, ViewContent } from "./api";
import type { CommandContext, ViewEvent } from "./index";

type Calls = {
  [K in keyof HostCalls]: (data: HostCalls[K]["data"]) => HostCalls[K]["result"];
};
type PostData<K extends keyof HostPosts> = HostPosts[K]["data"];

export type FakeOptions = {
  pluginId?: string;
  /** Message catalogs by language, e.g. `{ en }` from `./i18n/en.json`. */
  i18n?: Record<string, Record<string, string>>;
  locale?: string;
  /** The plugin's settings (`contributes.settings`), as `getSettings()` reads them. */
  settings?: Record<string, unknown>;
  /** Answers of your own, by host name, over the fake's (`atomd.vault.queryTasks`…). */
  handlers?: Partial<Calls> & Record<string, (data: never) => unknown>;
};

export function fakeAtomd(files: Record<string, string> = {}, options: FakeOptions | string = {}) {
  const { pluginId = "test-plugin", i18n, locale, settings: initial = {}, handlers: own } = typeof options === "string" ? { pluginId: options } : options;
  const notes = new Map(Object.entries(files));
  const binary = new Map<string, Buffer>();
  const folders = new Set<string>();
  const metadata = new Map<string, Metadata>();
  let open: string | null = null;
  const renders: PostData<"atomd.view.render">[] = [];
  const notices: PostData<"atomd.toast.show">[] = [];
  const blocks = new Map<string, UiSpec>();
  const margins = new Map<string, HostCalls["atomd.editor.setMargin"]["data"]>();
  const headers = new Map<string, HostCalls["atomd.editor.setHeader"]["data"]["header"]>();
  let looks: Record<string, HostCalls["atomd.app.setLook"]["data"]["tokens"]> = {};
  let blockSeq = 0;
  const settings: Record<string, unknown> = { ...initial };
  /** Files the plugin opened (`openFile`), and what it put in place of a selection. */
  const opened: HostCalls["atomd.workspace.openFile"]["data"][] = [];
  const replaced: HostCalls["atomd.editor.replaceSelection"]["data"][] = [];
  let selection: { path: string; text: string } | null = null;
  /** What the plugin told its panels (`postToPanels`, `serve`'s answers and news). */
  const panelPosts: HostCalls["atomd.panel.post"]["data"][] = [];
  let askSeq = 0;
  let agentSeq = 0;
  const agentReplies = new Map<number, (reply: HostCalls["atomd.agent.hook"]["data"]) => void>();

  const nameOf = (path: string) => path.split("/").at(-1)!;
  const extOf = (path: string) => { const name = nameOf(path); const dot = name.lastIndexOf("."); return dot > 0 ? name.slice(dot + 1).toLowerCase() : ""; };
  const basenameOf = (path: string) => { const name = nameOf(path); const ext = extOf(path); return ext ? name.slice(0, -ext.length - 1) : name; };
  const folderOf = (path: string) => { const slash = path.lastIndexOf("/"); return slash < 0 ? "" : path.slice(0, slash); };
  const isMarkdown = (path: string) => ["md", "markdown"].includes(extOf(path));
  const hash = (data: Buffer) => "test:" + data.toString("base64");
  const exists = (path: string) => notes.has(path) || binary.has(path) || folders.has(path);
  const under = (path: string, folder: string) => path.startsWith(folder + "/");
  function makeParents(path: string) {
    const parts = path.split("/");
    for (let i = 1; i < parts.length; i++) folders.add(parts.slice(0, i).join("/"));
  }
  function bytes(path: string) {
    return notes.has(path) ? Buffer.from(notes.get(path)!, "utf8") : binary.get(path);
  }
  for (const path of notes.keys()) makeParents(path);
  function tagsOf(path: string): string[] {
    const set = metadata.get(path)?.tags;
    if (set) return set.map((tag) => tag.replace(/^#/, ""));
    if (!notes.has(path) || !isMarkdown(path)) return [];
    const text = notes.get(path)!.replace(/```[\s\S]*?```/g, "");
    return [...new Set([...text.matchAll(/(?:^|\s)#([\p{L}\p{N}_\/-]+)/gu)].map((m) => m[1]))];
  }
  function fieldsOf(path: string): Record<string, unknown> {
    return {
      path, name: nameOf(path), basename: basenameOf(path), ext: extOf(path), folder: folderOf(path),
      size: bytes(path)!.length, mtime: 0, created: 0, markdown: isMarkdown(path),
    };
  }
  function matches(path: string, where: Condition | undefined): boolean {
    if (!where) return true;
    if ("and" in where) return where.and.every((w) => matches(path, w));
    if ("or" in where) return where.or.some((w) => matches(path, w));
    if ("not" in where) return !matches(path, where.not);
    if ("tag" in where) return tagsOf(path).some((tag) => tag.toLowerCase() === where.tag.replace(/^#/, "").toLowerCase());
    if ("folder" in where) return under(path, where.folder.replace(/\/$/, ""));
    if ("field" in where) {
      const v = fieldsOf(path)[where.field];
      const want = where.value;
      switch (where.op ?? "eq") {
        case "eq": return v === want;
        case "ne": return v !== want;
        case "in": return Array.isArray(want) && want.includes(v);
        case "contains": return String(v).includes(String(want));
        case "startsWith": return String(v).startsWith(String(want));
        case "exists": return v !== undefined;
        default: throw new Error(`fakeAtomd doesn't compare with ${where.op}: answer this query in handlers`);
      }
    }
    return true;
  }
  function read(path: string) {
    const data = bytes(path);
    if (!data) throw new Error("No file at " + path);
    return { path, size: data.length, hash: hash(data), data };
  }
  function body({ text, data, from }: { text?: string; data?: string; from?: string }) {
    if (from !== undefined) throw new Error("fakeAtomd has no plugin folder: answer `from` in handlers");
    if ((data === undefined) === (text === undefined)) throw new Error("Supply one of text, data or from");
    return text ?? Buffer.from(data!, "base64");
  }
  function put(path: string, content: string | Buffer) {
    makeParents(path);
    notes.delete(path);
    binary.delete(path);
    if (typeof content === "string") notes.set(path, content);
    else binary.set(path, content);
    const data = bytes(path)!;
    return { path, size: data.length, hash: hash(data) };
  }
  function remove(path: string) {
    if (!exists(path)) throw new Error("No file or folder at " + path);
    for (const files of [notes, binary, folders, metadata]) {
      for (const item of files.keys()) if (item === path || under(item, path)) files.delete(item);
    }
    if (open && (open === path || under(open, path))) open = null;
  }
  const emptyMetadata = (): Metadata => ({
    frontmatter: {}, frontmatterPosition: null, headings: [], links: [], embeds: [],
    blocks: [], tags: [], inlineTags: [], tasks: [], sections: [], listItems: [],
  });
  const calls = {
    "atomd.editor.read": () => open === null ? null : { path: open, text: notes.get(open) ?? "", hash: read(open).hash, selection: null },
    "atomd.vault.read": ({ path, encoding }) => {
      const { size, hash, data } = read(path);
      return encoding === "base64" ? { path, size, hash, data: data.toString("base64") } : { path, size, hash, text: data.toString("utf8") };
    },
    "atomd.vault.create": (data) => {
      if (exists(data.path)) throw new Error("Path already exists: " + data.path);
      return put(data.path, body(data as FileBody));
    },
    "atomd.vault.write": (data) => {
      const before = read(data.path);
      if (data.ifHash !== undefined && before.hash !== data.ifHash) throw new Error("ERR_CONFLICT: the file changed");
      return put(data.path, body(data as FileBody));
    },
    "atomd.vault.batch": ({ ops }) => {
      if (ops.length > 1000) throw new Error("At most 1000 ops at once.");
      return ops.map((op) => {
        try {
          if (op.op === "create" && exists(op.path)) throw new Error("Path already exists: " + op.path);
          const before = op.op === "write" ? read(op.path) : null;
          if (op.op === "write" && op.ifHash !== undefined && before?.hash !== op.ifHash) throw new Error("ERR_CONFLICT: the file changed");
          return put(op.path, body(op as FileBody));
        } catch (e) {
          return { path: op.path, error: e instanceof Error ? e.message : String(e) };
        }
      });
    },
    "atomd.vault.edit": ({ path, ifHash, edits }) => {
      const before = read(path);
      if (ifHash !== undefined && before.hash !== ifHash) throw new Error("ERR_CONFLICT: the file changed");
      let text = before.data.toString("utf8");
      for (const { find, replace } of edits) {
        if (!find || text.split(find).length !== 2) throw new Error("Edit must match exactly once");
        text = text.replace(find, () => replace);
      }
      return put(path, text);
    },
    "atomd.vault.rename": ({ from, to }) => {
      if (!exists(from) || exists(to) || under(to, from)) throw new Error("Cannot move " + from + " to " + to);
      const moved = (path: string) => to + path.slice(from.length);
      const matches = (path: string) => path === from || under(path, from);
      makeParents(to);
      moveEntries(notes);
      moveEntries(binary);
      moveEntries(metadata);
      for (const path of [...folders]) if (matches(path)) folders.add(moved(path));
      if (open && matches(open)) open = moved(open);
      remove(from);
      return { path: to, updated: [] };

      function moveEntries<T>(entries: Map<string, T>) {
        for (const [path, value] of [...entries]) if (matches(path)) entries.set(moved(path), value);
      }
    },
    "atomd.vault.delete": ({ path }) => { remove(path); return null; },
    "atomd.vault.copy": ({ from, to }) => {
      const data = bytes(from);
      if (!data || exists(to)) throw new Error("Cannot copy " + from + " to " + to);
      makeParents(to);
      if (notes.has(from)) notes.set(to, notes.get(from)!);
      else binary.set(to, data);
      return { path: to, size: data.length };
    },
    "atomd.vault.createFolder": ({ path }) => {
      if (exists(path)) throw new Error("Path already exists: " + path);
      makeParents(path);
      folders.add(path);
      return { path };
    },
    "atomd.vault.stat": ({ path }) => exists(path) ? {
      path, size: bytes(path)?.length ?? 0, isFile: !folders.has(path), isFolder: folders.has(path), mtime: 0, created: 0,
    } : null,
    "atomd.vault.readMetadata": ({ path }) => { read(path); return isMarkdown(path) ? metadata.get(path) ?? emptyMetadata() : null; },
    // Tags: a file's `metadata` ones when the test set them, else its `#tags`.
    "atomd.vault.listTags": (data) => {
      const prefix = (data?.prefix ?? "").replace(/^#/, "").toLowerCase();
      const counts = new Map<string, number>();
      for (const path of notes.keys()) {
        for (const tag of tagsOf(path)) if (tag.toLowerCase().startsWith(prefix)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
      return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag, count]) => ({ tag, count }));
    },
    // `where` by tag, folder, or a file's own field, `and`/`or`/`not`; `sort`
    // by a file's own fields; `limit` and `cursor`. Front matter, previews
    // and counts: answer them in `handlers`.
    "atomd.vault.queryFiles": (query) => {
      const keys = (Array.isArray(query.sort) ? query.sort : query.sort === undefined ? [] : [query.sort])
        .map((key) => typeof key === "string" ? { field: key, desc: false } : { field: key.field, desc: key.desc ?? false });
      const all = [...notes.keys(), ...binary.keys()].sort().filter((path) => matches(path, query.where));
      const compare = (a: unknown, b: unknown) => a === b ? 0 : (a as number | string) < (b as number | string) ? -1 : 1;
      all.sort((a, b) => {
        for (const { field, desc } of keys) {
          const order = compare(fieldsOf(a)[field], fieldsOf(b)[field]);
          if (order) return desc ? -order : order;
        }
        return compare(a, b);
      });
      const from = query.cursor ? Number(query.cursor) : 0;
      const after = all.slice(from);
      const page = after.slice(0, Math.min(query.limit ?? 100, 1000));
      const rows = page.map((path) => {
        const row = { ...fieldsOf(path), tags: tagsOf(path) } as FileRow & Record<string, unknown>;
        if (!query.select) return row;
        const picked: Record<string, unknown> = { path };
        for (const field of query.select) if (typeof field === "string" && field in row) picked[field] = row[field];
        return picked as FileRow;
      });
      return { rows, next: page.length < after.length ? String(from + page.length) : null, ...(query.total ? { total: all.length } : {}), ready: true };
    },
    // The note's lines as the editor's text blocks: a heading's text without
    // its marks, positions counted as the editor counts them (roughly).
    "atomd.editor.readTextBlocks": ({ path }) => {
      let from = 1;
      const blocks = (notes.get(path) ?? "").split("\n").filter((line) => line.trim()).map((line) => {
        const heading = /^(#{1,6})\s+(.*)$/.exec(line);
        const block = { from, type: heading ? "heading" : "paragraph", text: heading ? heading[2] : line };
        from += block.text.length + 2;
        return block;
      });
      return { version: 1, blocks };
    },
    "atomd.editor.getSelection": ({ path }) => {
      read(path);
      const text = selection?.path === path ? selection.text : "";
      return {
        path, from: 1, to: 1 + text.length, empty: !text, text, markdown: text, marks: [], block: "paragraph",
        inTable: false, cells: false, size: text.length, version: 1,
      } as HostCalls["atomd.editor.getSelection"]["result"];
    },
    "atomd.editor.replaceSelection": (data) => { read(data.path); replaced.push(data); return null; },
    "atomd.workspace.openFile": (data) => { read(data.path); opened.push(data); return null; },
    "atomd.settings.get": () => ({ ...settings }),
    "atomd.settings.set": ({ key, value }) => { settings[key] = value; return null; },
  } satisfies Partial<Calls>;

  const host = {
    params: { api: 1, pluginId, vault: "/test-vault", ...(i18n && { i18n }), ...(locale && { locale }) },
    handlers: {
      ...calls,
      "atomd.view.render": (data: PostData<"atomd.view.render">) => { renders.push(data); return null; },
      "atomd.toast.show": (data: PostData<"atomd.toast.show">) => { notices.push(data); return null; },
      "atomd.panel.post": (data: HostCalls["atomd.panel.post"]["data"]) => { panelPosts.push(data); return null; },
      "atomd.agent.hook": (data: HostCalls["atomd.agent.hook"]["data"]) => { agentReplies.get(data.seq)?.(data); return null; },
      "atomd.ui.block": (data: PostData<"atomd.ui.block">) => { blocks.set(data.key, data.spec); return null; },
      "atomd.editor.setMargin": (data: HostCalls["atomd.editor.setMargin"]["data"]) => { margins.set(`${data.margin}:${data.path}`, data); return null; },
      "atomd.editor.setHeader": (data: HostCalls["atomd.editor.setHeader"]["data"]) => {
        if (data.header) headers.set(data.path, data.header); else headers.delete(data.path);
        return null;
      },
      "atomd.app.setLook": (data: HostCalls["atomd.app.setLook"]["data"]) => {
        looks = { ...looks, [data.set ?? ""]: data.tokens };
        if (!data.tokens) delete looks[data.set ?? ""];
        return null;
      },
      ...own,
    },
  } satisfies HostOptions;

  return {
    host, notes, metadata, renders, notices, settings, opened, replaced, panelPosts,
    /** The editor shows file `path` (null: none). */
    editorChanged: async (app: App, path: string | null) => {
      if (path !== null) read(path);
      open = path;
      await app.host.send("atomd.editor.fileChanged", { path });
    },
    command: (app: App, id: string, context: CommandContext = { path: open }) =>
      app.host.send("atomd.commands.invoked", { id, context }),
    viewEvent: (app: App, event: ViewEvent) => app.host.send("atomd.view.action", event),
    /** The user pressed its status bar item `id` (none: the item set without one). */
    statusPressed: (app: App, id?: string) => app.host.send("atomd.statusBar.pressed", id === undefined ? {} : { id }),
    /** Opens a tab of view `view` (`leaf` its id): the plugin draws it. */
    openView: (app: App, view: string, leaf = "leaf-1", state: unknown = null) =>
      app.host.send("atomd.view.opened", { leaf, view, state }),
    /** A note shows a code block: its key, which `screen({ block })` takes. */
    codeBlock: async (app: App, language: string, source: string, path = "Demo.md") => {
      const key = `${path}:${language}:${++blockSeq}`;
      await app.host.send("atomd.codeBlock.render", { key, language, source, path });
      return key;
    },
    /** A Markdown file shows the plugin's block `block` (`contributes.blocks`, drawn with
     * `markdownBlock`): its key, which `screen({ block })` takes. */
    markdownBlock: async (app: App, block: string, source: string, path = "Demo.md", inputs: Record<string, unknown> = {}) => {
      const key = `${path}:${block}:${++blockSeq}`;
      await app.host.send("atomd.block.render", { key, block, surface: "markdown", path, inputs, state: null, source });
      return key;
    },
    /** A panel of `view` calls method `method` of the plugin's `serve`: its answer, or what it
     * threw as an Error. */
    ask: async (app: App, method: string, args?: unknown, view = "panel") => {
      const id = `test:${++askSeq}`;
      const answered = () => panelPosts.find((p) => (p.data as { $re?: string } | null)?.$re === id)?.data as
        { result?: unknown; error?: string } | undefined;
      await app.host.send("atomd.panel.message", { view, leaf: null, data: { $ask: id, method, args } });
      await app.waitUntil(() => answered() !== undefined);
      const answer = answered()!;
      if (typeof answer.error === "string") throw new Error(answer.error);
      return answer.result;
    },
    /** Selects `text` in note `path` (what `atomd.editor.getSelection` answers). */
    select: (path: string, text: string) => { read(path); selection = { path, text }; },
    /** The cards a margin shows beside note `path` (`margin(id).show`). */
    marginCards: (id: string, path: string) => margins.get(`${id}:${path}`)?.cards ?? [],
    /** A view shows file `path`: atomd asks for its header (`onFileHeader`). */
    fileShown: (app: App, path: string) => { read(path); return app.host.send("atomd.editor.header", { path }); },
    /** What the plugin last set above file `path`'s title (`setFileHeader`), or undefined. */
    fileHeader: (path: string) => headers.get(path),
    /** The plugin's window look by set (`atomd.app.setLook`). */
    look: () => looks,
    /** The open document was edited (`onEditorEdited`; `resource`s that reload on `editor` do). */
    editorEdited: (app: App, path: string) => app.host.send("atomd.editor.edited", { path }),
    /** The user changed setting `key` in Settings. */
    settingChanged: (app: App, key: string, value: unknown) => {
      settings[key] = value;
      return app.host.send("atomd.settings.changed", { key, value });
    },
    /** atomd's agent calls tool `name` (`agentTools`): what it answers, or
     * what it threw as an Error. */
    agentTool: async (app: App, name: string, args: unknown = {}) => {
      const id = ++agentSeq;
      let answer: HostCalls["atomd.agent.hook"]["data"] | undefined;
      agentReplies.set(id, (reply) => { answer = reply; });
      await app.host.send("atomd.agent.hook", { seq: id, chat: "test-chat", hook: "tool", data: { name, args, toolCallId: `call-${id}` } });
      await app.waitUntil(() => answer !== undefined);
      agentReplies.delete(id);
      if (answer!.error) throw new Error(answer!.error);
      return answer!.result;
    },
    /** Files changed, as atomd's index tells (`onVaultChanged`; `resource`s that reload on `vault` do). */
    vaultChanged: (app: App, modified: string[] = [], links = false) =>
      app.host.send("atomd.vault.changed", { changes: modified.map((path) => ({ kind: "modified", path })), all: false, links }),
    /** What a surface shows, used as a person would. */
    screen: (app: App, where: Where) => screen(app, where, () => {
      if ("block" in where) return blocks.get(where.block);
      if ("margin" in where) {
        const card = margins.get(`${where.margin}:${where.path}`)?.cards.find((c) => c.id === where.card);
        return card?.spec;
      }
      const view = "leaf" in where ? undefined : where.view;
      const last = renders.filter((r) => ("leaf" in where ? r.leaf === where.leaf : r.view === view)).at(-1);
      return (last?.content as ViewContent | undefined)?.spec;
    }),
  };
}

/** A surface: a view's tab (`{ leaf }`), the settings page
 * (`{ view: "settings" }`), a code block's
 * key, or a margin's card beside a note. */
export type Where = { view: string } | { leaf: string } | { block: string } | { margin: string; path: string; card: string };

function eventOf(where: Where): Partial<ViewEvent> {
  if ("block" in where) return { view: "block", key: where.block };
  if ("margin" in where) return { view: `margin:${where.margin}`, path: where.path, card: where.card };
  if ("leaf" in where) return { view: "", leaf: where.leaf };
  return { view: where.view };
}

/** A surface as a person sees it: its words, and what they can press,
 * check, pick and type into, found by the words on them. */
export function screen(app: App, where: Where, spec: () => UiSpec | undefined) {
  const state: Record<string, unknown> = {};
  let seen: UiSpec | undefined;
  const current = () => {
    const s = spec();
    if (s !== seen) {
      seen = s;
      for (const k of Object.keys(state)) delete state[k];
      Object.assign(state, s?.state ?? {});
    }
    return s;
  };
  const find = (words: string, types?: string[]): Shown => {
    const s = current();
    if (!s) throw new Error("nothing is drawn there yet");
    const found = shown(s).filter(({ el, props }) =>
      (!types || types.includes(el.type)) && ["label", "text", "title", "message", "placeholder", "trigger"].some((k) => props[k] === words));
    if (!found.length) throw new Error(`nothing says "${words}"; it shows: ${uiTexts(s).join(" | ")}`);
    return found[0];
  };
  const fire = async ({ id, el, row }: Shown, action: string, value: unknown) => {
    const s = current()!;
    const props = (el.props ?? {}) as Record<string, unknown>;
    const bound = ["value", "checked", "pressed", "selected", "page"].map((k) => props[k])
      .find((v): v is { $bindState: string } => typeof v === "object" && v !== null && "$bindState" in v);
    if (bound && action === "change") {
      const field = bound.$bindState.slice(1).replace(/~1/g, "/").replace(/~0/g, "~");
      state[field] = value;
      if (!el.on?.change) return;
    }
    await app.host.send("atomd.view.action", {
      ...eventOf(where), id, action, value,
      ...(row && { params: { item: row.item, index: row.index } }),
      ...(s.state || Object.keys(state).length ? { state: { ...state } } : {}),
    });
    await app.wait(20);
  };
  return {
    /** The spec drawn last. */
    spec: () => current(),
    /** Its words, in the order they show. */
    texts: () => uiTexts(current()),
    /** Whether something says `words`. */
    has: (words: string) => uiTexts(current()).includes(words),
    /** The first element of `type`. */
    find: (type: UiElement["type"]) => uiFind(current(), type),
    /** Presses what says `words` (a button, a link, an icon button's label). */
    press: (words: string) => fire(find(words), "press", null),
    /** Checks (or unchecks) the checkbox or switch that says `words`. */
    check: (words: string, on = true) => fire(find(words, ["Checkbox", "Switch", "Toggle"]), "change", on),
    /** Picks `value` in the choice that says `words`, or the only one. */
    pick: (value: unknown, words?: string) => {
      const kinds = ["Segmented", "Select", "Radio", "Tabs", "ToggleGroup"];
      const choice = words ? find(words, kinds) : shown(current()).find(({ el }) => kinds.includes(el.type));
      if (!choice) throw new Error("nothing to pick from");
      return fire(choice, "change", value);
    },
    /** Types `text` into the field that says `words` (label or placeholder). */
    type: (words: string, text: string, submit = false) => {
      const field = find(words, ["Input", "Textarea"]);
      return fire(field, "change", text).then(() => (submit ? fire(field, "submit", text) : undefined));
    },
    /** Waits until something says `words`. */
    waitFor: (words: string) => app.waitUntil(() => uiTexts(spec()).includes(words)),
  };
}

/** A spec's element `id`, with its props. */
export const uiElement = (spec: UiSpec | undefined, id: string): UiElement | undefined => spec?.elements[id];

/** An element as atomd shows it: its props with the state's and its
 * row's values in place (`row`: the item of an `Each` it is drawn for). */
type Shown = { id: string; el: UiElement; props: Record<string, unknown>; row?: { item: unknown; index: number } };

/** The elements a spec shows, in tree order from `id` (its root), an
 * `Each`'s rows drawn once per item of its list. */
export function shown(spec: UiSpec | undefined, id = spec?.root, row?: Shown["row"]): Shown[] {
  const el = spec && id !== undefined ? spec.elements[id] : undefined;
  if (!spec || !el) return [];
  const at = (path: string) => spec.state?.[path.slice(1).replace(/~1/g, "/").replace(/~0/g, "~")];
  const value = (v: unknown): unknown => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return v;
    if ("$item" in v) {
      const field = (v as { $item: string }).$item;
      return field ? (row?.item as Record<string, unknown> | undefined)?.[field] : row?.item;
    }
    if ("$state" in v) return at((v as { $state: string }).$state);
    if ("$index" in v) return row?.index;
    return v;
  };
  const props = Object.fromEntries(Object.entries((el.props ?? {}) as Record<string, unknown>).map(([k, v]) => [k, value(v)]));
  const self: Shown = { id: id!, el, props, ...(row && { row }) };
  // Its children, then what its props hold (a table's cells) and its slots.
  const placed: string[] = [];
  const cells = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(cells);
    else if (typeof v === "object" && v !== null && typeof (v as { element?: unknown }).element === "string") placed.push((v as { element: string }).element);
  };
  Object.values((el.props ?? {}) as Record<string, unknown>).forEach(cells);
  const slots = Object.values((el as { slots?: Record<string, string[]> }).slots ?? {}).flat();
  const kids = (r?: Shown["row"]) => [...(el.children ?? []), ...placed, ...slots].flatMap((c) => shown(spec, c, r));
  const repeat = (el as { repeat?: { statePath: string } }).repeat;
  if (!repeat) return [self, ...kids(row)];
  const items = at(repeat.statePath);
  return [self, ...(Array.isArray(items) ? items.flatMap((item, index) => kids({ item, index })) : [])];
}

/** The texts a spec shows (its Texts', Buttons' labels…), in tree order from `id` (its root). */
export function uiTexts(spec: UiSpec | undefined, id = spec?.root): string[] {
  return shown(spec, id).flatMap(({ props }) => ["text", "label", "title", "message"].map((k) => props[k]).filter((v): v is string => typeof v === "string"));
}

/** The first element of a spec of `type` (in tree order), if one. */
export function uiFind(spec: UiSpec | undefined, type: UiElement["type"], id = spec?.root): UiElement | undefined {
  const el = spec && id !== undefined ? spec.elements[id] : undefined;
  if (!el) return undefined;
  if (el.type === type) return el;
  for (const c of el.children ?? []) {
    const found = uiFind(spec, type, c);
    if (found) return found;
  }
  return undefined;
}
