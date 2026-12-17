import { expect, test } from "nsh/test";
import type { Note, SyncPage, SyncRequest } from "./src/dinox";
import { pullAll, type Io, type Settings, type State, type Synced } from "./src/sync";
import {
  DEFAULT_TEMPLATE, baseFilename, frontmatterEntries, list, noteFolder, renderTemplate, cleanImages, tagsOf,
  templateError, updateDaily, withEntries,
} from "./src/text";

// ------------------------------------------------------------ an in-memory vault and Dinox

function note(id: string, over: Partial<Note> = {}): Note {
  return {
    noteId: id, title: `Note ${id}`, content: `Body of ${id}`, type: "note", tags: [], zettelBoxes: [], parentNoteId: "",
    audioUrl: "", isDel: false, outOfScope: false, createTime: "2025-03-15 06:30:00+00", updateTime: "2025-03-15T07:00:00Z", ...over,
  };
}

function world(files: Record<string, string> = {}) {
  const vault = new Map(Object.entries(files));
  const hash = (text: string) => `h${text.length}:${[...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)}`;
  let pages: Note[][] = [];
  const requests: SyncRequest[] = [];
  const trashed: string[] = [];
  let answer = true;
  const asked: number[] = [];
  const io: Io = {
    async fetchPage(req) {
      requests.push(req);
      const at = req.cursor ? Number(req.cursor) : 0;
      const page: SyncPage = { notes: pages[at] ?? [], hasMore: at + 1 < pages.length, nextCursor: at + 1 < pages.length ? String(at + 1) : null };
      return page;
    },
    fetchBoxes: async () => [
      { id: "b1", name: "研究", parentId: null, path: "研究", priority: 0 },
      { id: "b2", name: "AI", parentId: "b1", path: "研究/AI", priority: 0 },
    ],
    async findIds(ignoreKey) {
      const out = new Map();
      for (const [path, text] of vault) {
        const fm = frontmatterEntries(text);
        const id = (fm.get("noteId")?.[0] ?? "").split(":")[1]?.trim();
        if (id) out.set(id, { path, ignore: (fm.get(ignoreKey)?.[0] ?? "").endsWith("true") });
      }
      return out;
    },
    read: async (path) => (vault.has(path) ? { text: vault.get(path)!, hash: hash(vault.get(path)!) } : null),
    exists: async (path) => vault.has(path),
    async create(path, text) {
      if (vault.has(path)) throw new Error("exists");
      vault.set(path, text);
      return hash(text);
    },
    async write(path, text, ifHash) {
      if (hash(vault.get(path) ?? "") !== ifHash) throw new Error("ERR_CONFLICT");
      vault.set(path, text);
      return hash(text);
    },
    async rename(from, to) {
      vault.set(to, vault.get(from)!);
      vault.delete(from);
      return to;
    },
    async trash(path) {
      trashed.push(path);
      vault.delete(path);
    },
    attach: async (_path, _url, name) => `attachments/${name}`,
    async daily(day, create) {
      const path = `Daily/${day}.md`;
      if (!vault.has(path) && create) vault.set(path, "# Day\n");
      return vault.has(path) ? path : null;
    },
    async confirm(count) {
      asked.push(count);
      return answer;
    },
    progress() {},
  };
  return {
    io, vault, requests, trashed, asked,
    serve: (...p: Note[][]) => { pages = p; },
    answer: (yes: boolean) => { answer = yes; },
  };
}

const settings = (over: Partial<Settings> = {}): Settings => ({
  dir: "Dinox Sync", fileLayout: "flat", filenameFormat: "title", filenameTemplate: "", typeFolders: false,
  noteFolder: "note", materialFolder: "material", boxFolders: false, template: DEFAULT_TEMPLATE, ignoreKey: "ignore_sync",
  preserveKeys: [], attachments: false, daily: null, scope: null, ...over,
});

/** Runs pulls with state and records carried over, as the plugin does. */
function syncer(w: ReturnType<typeof world>, s: Settings) {
  let state: State = { lastSync: null, signature: "" };
  const records = new Map<string, Synced>();
  return {
    records,
    async run(full = false) {
      const r = await pullAll(w.io, s, state, records, full);
      state = r.state;
      return r;
    },
  };
}

// ------------------------------------------------------------ text

test("renders the template as Mustache, without HTML escaping", () => {
  const out = renderTemplate("{{title}}\ntags:\n{{#tags}}\n  - {{.}}\n{{/tags}}\n{{^audio}}no audio{{/audio}}", { title: "A & B", tags: ["x", "y"], audio: "" });
  expect(out).toBe("A & B\ntags:\n  - x\n  - y\nno audio");
  expect(templateError("{{#tags}}open")).toContain("Unclosed");
  expect(templateError(DEFAULT_TEMPLATE)).toBe(null);
});

test("names and places files as the layout says", () => {
  const n = note("550e8400-e29b", { title: "读书/笔记?", zettelBoxes: [{ id: "b2", name: "AI", path: "研究/AI" }], type: "crawl" });
  expect(baseFilename(n, { filenameFormat: "noteId", filenameTemplate: "" })).toBe("550e8400_e29b");
  expect(baseFilename(n, { filenameFormat: "title", filenameTemplate: "" })).toBe("读书-笔记");
  expect(baseFilename(n, { filenameFormat: "template", filenameTemplate: "{{noteId}}-{{title}}" })).toBe("550e8400-e29b-读书-笔记");
  const layout = settings({ typeFolders: true, boxFolders: true, fileLayout: "nested" });
  expect(noteFolder(n, layout, null)).toMatch(/^Dinox Sync\/material\/研究\/AI\/2025-03-1[45]$/);
});

test("front matter entries are replaced, kept and read", () => {
  const text = "---\ntitle: A\ntags:\n  - one\n  - two\n---\nBody #three";
  expect(list(frontmatterEntries(text), "tags")).toEqual(["one", "two"]);
  expect(tagsOf(text)).toEqual(["one", "two", "three"]);
  expect(withEntries(text, new Map([["status", ["status: done"]], ["title", null]]))).toBe("---\ntags:\n  - one\n  - two\nstatus: done\n---\nBody #three");
});

test("images lose their queries outside code", () => {
  expect(cleanImages("![a](https://x.com/a.png?sig=1#f) `![b](https://x.com/b.png?k=1)`")).toBe("![a](https://x.com/a.png#f) `![b](https://x.com/b.png?k=1)`");
  expect(cleanImages('a <img src="https://x.com/p/a.png?sig=1&amp;x=2" alt="图片" data-src="no" data-type="image"> b')).toBe("a ![图片](https://x.com/p/a.png) b");
  expect(cleanImages("<img src='my pic.png'>")).toBe("![](<my pic.png>)");
  expect(cleanImages("`<img src=\"a.png\">` <img alt=\"x\">")).toBe("`<img src=\"a.png\">` <img alt=\"x\">");
});

test("the daily note's Dinox block gains and loses links", () => {
  const opts = { heading: "## Dinox Notes", insertTo: "bottom" as const, linkStyle: "wikilink" as const, preview: true };
  const once = updateDaily("# Day\n", [{ target: "Dinox Sync/A", title: "Alpha", preview: "first line" }], [], opts)!;
  expect(once).toBe("# Day\n\n## Dinox Notes\n<!-- Dinox -->\n- [[Dinox Sync/A|Alpha]]\n  > first line\n<!-- /Dinox -->\n");
  expect(updateDaily(once, [{ target: "Dinox Sync/A", title: "Alpha", preview: "first line" }], [], opts)).toBe(null);
  expect(updateDaily(once, [], ["Dinox Sync/A"], opts)).toBe("# Day\n\n## Dinox Notes\n<!-- Dinox -->\n<!-- /Dinox -->\n");
});

// ------------------------------------------------------------ the engine

test("a first sync pulls everything; the next only what changed since", async () => {
  const w = world();
  const s = syncer(w, settings());
  w.serve([note("a"), note("b")], [note("c")]);
  const first = await s.run();
  expect(first.full).toBe(true);
  expect(first.counts.created).toBe(3);
  expect(w.requests[0].since).toBe(null);
  expect([...w.vault.keys()].sort()).toEqual(["Dinox Sync/Note-a.md", "Dinox Sync/Note-b.md", "Dinox Sync/Note-c.md"]);
  expect(w.vault.get("Dinox Sync/Note-a.md")).toContain("noteId: a");

  w.serve([note("a", { content: "New body", updateTime: "2025-03-16T00:00:00Z" })]);
  const next = await s.run();
  expect(next.full).toBe(false);
  expect(w.requests.at(-1)!.since).toBe("2025-03-15T07:00:00.000Z");
  expect(w.requests.at(-1)!.includeDeleted).toBe(true);
  expect(next.counts.updated).toBe(1);
  expect(w.vault.get("Dinox Sync/Note-a.md")).toContain("New body");
});

test("a note edited here is not overwritten, nor removed", async () => {
  const w = world();
  const s = syncer(w, settings());
  w.serve([note("a")]);
  await s.run();
  w.vault.set("Dinox Sync/Note-a.md", w.vault.get("Dinox Sync/Note-a.md") + "\nmy thoughts");
  w.serve([note("a", { content: "Remote", updateTime: "2025-03-16T00:00:00Z" })]);
  const r = await s.run();
  expect(r.counts.conflicts).toBe(1);
  expect(w.vault.get("Dinox Sync/Note-a.md")).toContain("my thoughts");
  expect(s.records.get("a")!.c).toBe("2025-03-16T00:00:00Z");
  w.serve([note("a", { isDel: true, updateTime: "2025-03-17T00:00:00Z" })]);
  await s.run();
  expect(w.trashed).toEqual([]);
});

test("ignored notes stay; preserved properties are carried; deletions go to the trash", async () => {
  const w = world();
  const s = syncer(w, settings({ preserveKeys: ["status"] }));
  w.serve([note("a"), note("b")]);
  await s.run();
  // The user marks one note and adds a property to the other, then a
  // sync with "discard local edits" semantics isn't needed: edits to a
  // preserved key are the user's.
  const b = w.vault.get("Dinox Sync/Note-b.md")!;
  w.vault.set("Dinox Sync/Note-a.md", w.vault.get("Dinox Sync/Note-a.md")!.replace("---\n", "---\nignore_sync: true\n"));
  s.records.get("a")!.h = (await w.io.read("Dinox Sync/Note-a.md"))!.hash;
  w.vault.set("Dinox Sync/Note-b.md", b.replace("---\n", "---\nstatus: reading\n"));
  s.records.get("b")!.h = (await w.io.read("Dinox Sync/Note-b.md"))!.hash;
  w.serve([note("a", { content: "Remote a", updateTime: "2025-03-16T00:00:00Z" }), note("b", { content: "Remote b", updateTime: "2025-03-16T00:00:00Z" })]);
  const r = await s.run();
  expect(r.counts.ignored).toBe(1);
  expect(w.vault.get("Dinox Sync/Note-a.md")).not.toContain("Remote a");
  expect(w.vault.get("Dinox Sync/Note-b.md")).toContain("Remote b");
  expect(w.vault.get("Dinox Sync/Note-b.md")).toContain("status: reading");

  w.serve([note("b", { isDel: true, updateTime: "2025-03-17T00:00:00Z" })]);
  const gone = await s.run();
  expect(gone.counts.deleted).toBe(1);
  expect(w.trashed).toEqual(["Dinox Sync/Note-b.md"]);
});

test("a full sync asks before removing notes Dinox no longer has", async () => {
  const w = world();
  const s = syncer(w, settings());
  w.serve([note("a"), note("b")]);
  await s.run();
  w.serve([note("a")]);
  w.answer(false);
  await s.run(true);
  expect(w.asked).toEqual([1]);
  expect(w.vault.has("Dinox Sync/Note-b.md")).toBe(true);
  w.answer(true);
  const r = await s.run(true);
  expect(r.counts.deleted).toBe(1);
  expect(w.vault.has("Dinox Sync/Note-b.md")).toBe(false);
});

test("child cards land beside their parent with a link to it, wherever the parent comes", async () => {
  const w = world();
  const s = syncer(w, settings({ fileLayout: "nested" }));
  // Newest first: the child before its parent, on an earlier page.
  w.serve([note("kid", { title: "", parentNoteId: "mom", createTime: "2025-04-01 10:00:00+00" })], [note("mom")]);
  await s.run();
  const kid = [...w.vault.keys()].find((p) => p.includes("kid"))!;
  const mom = [...w.vault.keys()].find((p) => p.includes("mom"))!;
  expect(kid.split("/").slice(0, -1)).toEqual(mom.split("/").slice(0, -1));
  expect(w.vault.get(kid)).toContain(`parent: "[[${mom.replace(/\.md$/, "")}]]"`);
});

test("a renamed box moves its notes; a note the user moved stays", async () => {
  const w = world();
  const s = syncer(w, settings({ boxFolders: true }));
  w.serve([note("a", { zettelBoxes: [{ id: "b1", name: "研究", path: "研究" }] }), note("b", { zettelBoxes: [{ id: "b1", name: "研究", path: "研究" }] })]);
  await s.run();
  await w.io.rename("Dinox Sync/研究/Note-b.md", "Mine/Note-b.md");
  w.serve([
    note("a", { zettelBoxes: [{ id: "b1", name: "学习", path: "学习" }], updateTime: "2025-03-16T00:00:00Z" }),
    note("b", { zettelBoxes: [{ id: "b1", name: "学习", path: "学习" }], updateTime: "2025-03-16T00:00:00Z" }),
  ]);
  const r = await s.run(true);
  expect(r.counts.moved).toBe(1);
  expect(w.vault.has("Dinox Sync/学习/Note-a.md")).toBe(true);
  expect(w.vault.has("Mine/Note-b.md")).toBe(true);
});

test("a scope or layout change makes the next sync a full one", async () => {
  const w = world();
  const s = syncer(w, settings());
  w.serve([note("a")]);
  await s.run();
  w.serve([note("a")]);
  expect((await s.run()).full).toBe(false);
  const scoped = syncer(w, settings({ scope: ["b1"] }));
  w.serve([note("a")]);
  const r = await scoped.run();
  expect(r.full).toBe(true);
  expect(w.requests.at(-1)!.boxIds).toEqual(["b1"]);
});

test("daily notes link the day's synced notes", async () => {
  const w = world();
  const s = syncer(w, settings({ daily: { heading: "## Dinox Notes", insertTo: "bottom", linkStyle: "wikilink", preview: false, createIfMissing: true } }));
  w.serve([note("a", { createTime: "2025-03-15T12:00:00" })]);
  await s.run();
  expect(w.vault.get("Daily/2025-03-15.md")).toBe("# Day\n\n## Dinox Notes\n<!-- Dinox -->\n- [[Dinox Sync/Note-a|Note a]]\n<!-- /Dinox -->\n");
});

test("a failed note keeps the next sync's start where it was", async () => {
  const w = world();
  const s = syncer(w, settings());
  w.serve([note("a")]);
  await s.run();
  const create = w.io.create;
  w.io.create = async (path, text) => (path.includes("Note-b") ? Promise.reject(new Error("disk full")) : create(path, text));
  w.serve([note("b", { updateTime: "2025-03-20T00:00:00Z" })]);
  const r = await s.run();
  expect(r.counts.failed).toBe(1);
  expect(r.state.lastSync).toBe("2025-03-15T07:00:00.000Z");
  w.io.create = create;
  w.serve([note("b", { updateTime: "2025-03-20T00:00:00Z" })]);
  const again = await s.run();
  expect(again.counts.created).toBe(1);
  expect(again.state.lastSync).toBe("2025-03-20T00:00:00.000Z");
});
