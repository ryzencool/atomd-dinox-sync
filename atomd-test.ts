// An in-memory atomd for tests that open the plugin with nsh/test.
import { Buffer } from "buffer";
import type { App, HostOptions } from "nsh/test";
import type { HostCalls, HostPosts, Metadata, NoteWithHash } from "./atomd-api";
import type { CommandContext, SidebarContent, ViewEvent } from "./atomd";

type Calls = {
  [K in keyof HostCalls]: (data: HostCalls[K]["data"]) => HostCalls[K]["result"];
};
type PostData<K extends keyof HostPosts> = HostPosts[K]["data"];

export type FakeOptions = {
  pluginId?: string;
  /** Message catalogs by language, e.g. `{ en }` from `./i18n/en.json`. */
  i18n?: Record<string, Record<string, string>>;
  locale?: string;
};

export function fakeAtomd(files: Record<string, string> = {}, options: FakeOptions | string = {}) {
  const { pluginId = "test-plugin", i18n, locale } = typeof options === "string" ? { pluginId: options } : options;
  const notes = new Map(Object.entries(files));
  const binary = new Map<string, Buffer>();
  const folders = new Set<string>();
  const metadata = new Map<string, Metadata>();
  let open: string | null = null;
  const renders: PostData<"atomd.ui.render">[] = [];
  const notices: PostData<"atomd.ui.notify">[] = [];

  const title = (path: string) => path.split("/").at(-1)!.replace(/\.md$/i, "");
  const hash = (markdown: string) => "test:" + markdown;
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
  function read(path: string): NoteWithHash {
    const markdown = notes.get(path);
    if (markdown === undefined) throw new Error("No note at " + path);
    return { path, title: title(path), markdown, hash: hash(markdown) };
  }
  function create(path: string, text: string) {
    if (exists(path)) throw new Error("Path already exists: " + path);
    makeParents(path);
    notes.set(path, text);
    return read(path);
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
    "atomd.note.read": () => open === null ? null : { ...read(open), selection: null },
    "atomd.vault.read": ({ path }) => read(path),
    "atomd.vault.list": ({ folder } = {}) => [...notes.keys()].sort()
      .filter((path) => !folder || under(path, folder.replace(/\/$/, "")))
      .map((path) => ({ path, title: title(path), size: bytes(path)!.length, mtime: 0 })),
    "atomd.vault.create": ({ path, markdown = "" }) => ({ path: create(path, markdown).path }),
    "atomd.vault.modify": ({ path, ifHash, text, edits }) => {
      const before = read(path);
      if (ifHash !== undefined && before.hash !== ifHash) throw new Error("ERR_CONFLICT: note changed");
      let markdown = text ?? before.markdown;
      for (const { find, replace } of edits ?? []) {
        if (!find || markdown.split(find).length !== 2) throw new Error("Edit must match exactly once");
        markdown = markdown.replace(find, () => replace);
      }
      notes.set(path, markdown);
      return { hash: hash(markdown) };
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
    "atomd.vault.readBinary": ({ path, encoding }) => {
      const data = bytes(path);
      if (!data) throw new Error("No file at " + path);
      if (encoding === "utf8") return { path, size: data.length, text: data.toString("utf8") };
      return { path, size: data.length, data: data.toString("base64") };
    },
    "atomd.vault.writeBinary": ({ path, data, text, overwrite }) => {
      if (/\.md$/i.test(path) || folders.has(path) || (exists(path) && !overwrite)) throw new Error("Cannot write " + path);
      if ((data === undefined) === (text === undefined)) throw new Error("Supply either data or text");
      const content = text === undefined ? Buffer.from(data!, "base64") : Buffer.from(text, "utf8");
      makeParents(path);
      binary.set(path, content);
      return { path, size: content.length };
    },
    "atomd.vault.stat": ({ path }) => exists(path) ? {
      path, size: bytes(path)?.length ?? 0, isFile: !folders.has(path), isFolder: folders.has(path), mtime: 0, ctime: 0,
    } : null,
    "atomd.vault.files": ({ folder, extensions, after, limit = 1000 }) => {
      const allowed = extensions?.map((extension) => extension.toLowerCase());
      const files = [...notes.keys(), ...binary.keys()].sort()
        .filter((path) => (!folder || under(path, folder.replace(/\/$/, ""))) && (!after || path > after)
          && (!allowed || allowed.includes(path.split(".").at(-1)!.toLowerCase())))
        .map((path) => ({ path, size: bytes(path)!.length, mtime: 0, note: notes.has(path) }));
      const page = files.slice(0, Math.min(limit, 5000));
      return { files: page, next: page.length < files.length ? page.at(-1)?.path ?? null : null, ready: true };
    },
    "atomd.metadata.get": ({ path }) => { read(path); return metadata.get(path) ?? emptyMetadata(); },
  } satisfies Partial<Calls>;

  const host = {
    params: { api: 1, pluginId, vault: "/test-vault", ...(i18n && { i18n }), ...(locale && { locale }) },
    handlers: {
      ...calls,
      "atomd.ui.render": (data: PostData<"atomd.ui.render">) => { renders.push(data); return null; },
      "atomd.ui.notify": (data: PostData<"atomd.ui.notify">) => { notices.push(data); return null; },
      "atomd.panel.post": () => null,
    },
  } satisfies HostOptions;

  return {
    host, notes, metadata, renders, notices,
    sidebar: () => renders.filter((render) => render.view === "sidebar").at(-1)?.content as SidebarContent | undefined,
    noteChanged: async (app: App, path: string | null) => {
      const note = path === null ? null : read(path);
      open = path;
      await app.host.send("atomd.note.changed", { note: note && { path: note.path, title: note.title } });
    },
    command: (app: App, id: string, context: CommandContext = { path: open }) =>
      app.host.send("atomd.command", { id, context }),
    viewEvent: (app: App, event: ViewEvent) => app.host.send("atomd.view.event", event),
  };
}
