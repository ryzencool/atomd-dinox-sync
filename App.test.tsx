import { expect, open, test } from "nsh/test";
import type { HostCalls } from "./atomd-api";
import { fakeAtomd } from "./atomd-test";
import en from "./i18n/en.json";
import { SYNC_URL, normalizeTime, notePathBase, remoteImages, renderNote, type DinoxNote } from "./src/dinox";

const note = (over: Partial<DinoxNote>): DinoxNote => ({
  noteId: "n1", title: "Hello", contentMd: "Body", tags: [], zettelBoxes: [],
  createdAt: "2025-01-02 03:04:05", updatedAt: "2025-01-02 03:04:05", ...over,
});

test("renders a note with front matter, tags and boxes", () => {
  const { frontmatter, body } = renderNote(note({
    tags: ["#研究/AI", "a b"], zettelBoxes: [{ id: "b", name: "子", path: "父/子" }],
    parentNoteId: "p1", audioUrl: "https://x.test/a.m4a",
  }), { parent: "Dinox/Parent" });
  expect(frontmatter).toContain('dinox_id: "n1"');
  expect(frontmatter).toContain('tags:\n  - "研究/AI"\n  - "a-b"');
  expect(frontmatter).toContain('dinox_boxes:\n  - "父/子"');
  expect(frontmatter).toContain("created: 2025-01-02T03:04:05");
  expect(frontmatter).toContain('parent: "[[Dinox/Parent]]"');
  expect(body).toBe("[🎙](https://x.test/a.m4a)\n\nBody\n");
});

test("names notes from boxes and titles, safely", () => {
  const layout = { folder: "Dinox", boxFolders: true };
  expect(notePathBase(note({ title: 'a/b: "c"', zettelBoxes: [{ id: "b", name: "子", path: "父/子" }] }), layout))
    .toBe("Dinox/父/子/a-b- -c-");
  expect(notePathBase(note({ title: "", contentMd: "# First line\nmore" }), layout)).toBe("Dinox/First line");
  expect(notePathBase(note({ title: "", contentMd: "" }), { folder: "Dinox", boxFolders: false })).toBe("Dinox/Dinox 2025-01-02");
});

test("parses Dinox timestamps", () => {
  expect(normalizeTime("2025-01-02 03:04:05")).toBe("2025-01-02T03:04:05");
  expect(normalizeTime("2025-01-02T03:04")).toBe("2025-01-02T03:04:00");
  expect(normalizeTime("garbage")).toBe(null);
  expect(normalizeTime("2025-01-02 03:04:05.123456+00")).toBe(normalizeTime("2025-01-02T03:04:05.123Z"));
});

test("finds remote images", () => {
  expect(remoteImages('![a](https://i.test/1.png) <img src="https://i.test/2.jpg"> ![](local.png)'))
    .toEqual(["https://i.test/1.png", "https://i.test/2.jpg"]);
});

/** A vault host with what the importer calls beyond the stock fake. */
function vault(files: Record<string, string> = {}) {
  const atomd = fakeAtomd(files, { i18n: { en }, pluginId: "dinox-import" });
  const storage = new Map<string, unknown>();
  const settings: Record<string, unknown> = { token: "tok", folder: "Dinox", boxFolders: true, attachments: false, deletions: true };
  const deleted: string[] = [];
  const downloads: HostCalls["atomd.files.download"]["data"][] = [];
  const saves: HostCalls["atomd.attachments.save"]["data"][] = [];
  const staged = new Set<string>();
  const handlers = atomd.host.handlers as Record<string, (data: any) => unknown>;
  const front = (md: string) => {
    const fm: Record<string, unknown> = {};
    const m = /^---\n([\s\S]*?)\n---/.exec(md);
    for (const line of m?.[1].split("\n") ?? []) {
      const kv = /^(\w+): (.*)$/.exec(line);
      if (kv) fm[kv[1]] = kv[2].startsWith('"') ? JSON.parse(kv[2]) : kv[2] === "true" ? true : kv[2];
    }
    return fm;
  };
  Object.assign(handlers, {
    "atomd.settings.get": () => settings,
    "atomd.storage.get": ({ key }: { key: string }) => storage.get(key) ?? null,
    "atomd.storage.set": ({ key, value }: { key: string; value: unknown }) => { storage.set(key, value); return null; },
    "atomd.ui.status": () => null,
    "atomd.files.download": (data: HostCalls["atomd.files.download"]["data"]) => {
      downloads.push(data);
      staged.add(data.to);
      return { path: data.to, size: 1, sha256: "test" };
    },
    "atomd.attachments.save": (data: HostCalls["atomd.attachments.save"]["data"]) => {
      saves.push(data);
      const { note, name, from } = data;
      if (!atomd.notes.has(note) || !from || !staged.has(from)) throw new Error("Missing note or staged download");
      const path = `Media/${name}`;
      const link = `../Media/${encodeURIComponent(name)}`;
      atomd.host.handlers["atomd.vault.writeBinary"]({ path, text: "x", overwrite: true });
      return { path, link, markdown: `![](${link})` };
    },
    "atomd.vault.delete": ({ path }: { path: string }) => { deleted.push(path); atomd.notes.delete(path); return null; },
    "atomd.metadata.query": ({ where, offset = 0 }: { where: { field: string }; offset?: number }) => {
      const key = where.field.replace("frontmatter.", "");
      const rows = [...atomd.notes.entries()]
        .map(([path, md]) => ({ path, frontmatter: front(md) }))
        .filter((r) => r.frontmatter[key] !== undefined);
      return { rows: rows.slice(offset, offset + 1000), total: rows.length, ready: true };
    },
  });
  return { atomd, storage, settings, deleted, handlers, downloads, saves };
}

const page = (notes: DinoxNote[], more = false) => ({
  code: "000000", msg: "ok",
  data: { notes, nextCursor: more ? "c2" : null, hasMore: more, serverTime: "2025-02-01T00:00:00Z" },
});

function syncRoute(respond: (request: { since: string | null }) => ReturnType<typeof page>) {
  return {
    [`POST ${SYNC_URL}`]: (req: { body: string }) => ({
      status: 200, headers: { "content-type": "application/json" },
      body: JSON.stringify(respond(JSON.parse(req.body))),
    }),
  };
}

function hostConflict() {
  return Object.assign(new Error("ERR_CONFLICT: note changed"), { code: "ERR_NSH_HOST_ERROR" });
}

test("imports, then updates, renames-safe and deletes on the next run", async () => {
  const { atomd, storage, deleted, handlers } = vault({ "Mine/Moved.md": '---\ndinox_id: "n2"\nupdated: 2024-01-01T00:00:00\n---\nold\n' });
  const modify = handlers["atomd.vault.modify"];
  let childHash: string | undefined;
  handlers["atomd.vault.modify"] = (data: HostCalls["atomd.vault.modify"]["data"]) => {
    if (data.path === "Dinox/Child.md") childHash = data.ifHash;
    return modify(data);
  };
  const requests: any[] = [];
  let round = 0;
  const responses = [
    [page([note({ noteId: "c1", title: "Child", parentNoteId: "n1" })], true),
     page([note({ noteId: "n1", zettelBoxes: [{ id: "b", name: "Box", path: "Box" }] }), note({ noteId: "n2", title: "Two", contentMd: "new" })])],
    [page([note({ noteId: "n1", isDel: true, contentMd: "" })])],
  ];
  let i = 0;
  const network = {
    [`POST ${SYNC_URL}`]: (req: { body: string }) => {
      requests.push(JSON.parse(req.body));
      return { status: 200, headers: { "content-type": "application/json" }, body: JSON.stringify(responses[round][i++]) };
    },
  };
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length > 0);
  expect(atomd.notices.at(-1)?.message).toBe("Dinox import finished: 2 new · 1 updated");
  expect(requests[0]).toMatchObject({ since: null, cursor: null, includeDeleted: false });
  expect(requests[1]).toMatchObject({ cursor: "c2" });
  expect(atomd.notes.get("Dinox/Box/Hello.md")).toContain('dinox_id: "n1"');
  // The child came before its parent: linked at the end.
  const { frontmatter, body } = renderNote(note({ noteId: "c1", title: "Child", parentNoteId: "n1" }));
  expect(childHash).toBe("test:" + frontmatter + body);
  expect(atomd.notes.get("Dinox/Child.md")).toContain('parent: "[[Dinox/Box/Hello]]"');
  // A note the user moved is updated where it is.
  expect(atomd.notes.get("Mine/Moved.md")).toContain("new");
  expect(storage.get("state")).toMatchObject({ lastSync: "2025-02-01T00:00:00Z", total: 3 });

  round = 1; i = 0;
  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length > 1);
  expect(requests[2]).toMatchObject({ since: "2025-02-01T00:00:00Z", includeDeleted: true });
  expect(deleted).toEqual(["Dinox/Box/Hello.md"]);
  expect(atomd.notices.at(-1)?.message).toBe("Dinox import finished: 0 new · 0 updated · 1 removed");
});

test("asks for a token first", async () => {
  const { atomd, settings } = vault();
  settings.token = "";
  using app = await open("./App.tsx", { host: atomd.host, network: {} } as any);
  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length > 0);
  expect(atomd.notices[0].message).toContain("API token");
});

test("downloads an image and recording, then reuses both on a newer full re-import", async () => {
  const { atomd, settings, storage, downloads, saves } = vault();
  settings.attachments = true;
  const path = "Dinox/Hello.md";
  const imageUrl = "https://media.test/cover%20art.png?download=1";
  const audioUrl = "https://media.test/recording.m4a";
  const imageLink = "../Media/cover%20art.png";
  const audioLink = "../Media/recording.m4a";
  let remote = note({ contentMd: `![Cover](${imageUrl})`, audioUrl });
  const requests: (string | null)[] = [];
  const network = syncRoute(({ since }) => { requests.push(since); return page([remote]); });
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(atomd.notices[0].message).toBe("Dinox import finished: 1 new · 0 updated");
  expect(downloads.map(({ url }) => url)).toEqual([audioUrl, imageUrl]);
  expect(saves).toEqual([
    { note: path, name: "recording.m4a", from: downloads[0].to },
    { note: path, name: "cover art.png", from: downloads[1].to },
  ]);
  expect(storage.get("files/n1")).toEqual({ [audioUrl]: audioLink, [imageUrl]: imageLink });
  expect(atomd.notes.get(path)).toContain(`![](${audioLink})\n\n![Cover](${imageLink})`);

  remote = { ...remote, updatedAt: "2025-02-02T00:00:00", contentMd: `New body\n\n![Cover](${imageUrl})` };
  await atomd.command(app, "dinox-import.full");
  await app.waitUntil(() => atomd.notices.length === 2);
  expect(requests).toEqual([null, null]);
  expect(atomd.notices[1].message).toBe("Dinox import finished: 0 new · 1 updated");
  expect(downloads.length).toBe(2);
  expect(saves.length).toBe(2);
  expect(atomd.notes.get(path)).toContain("updated: 2025-02-02T00:00:00");
  expect(atomd.notes.get(path)).toContain(`![](${audioLink})\n\nNew body\n\n![Cover](${imageLink})`);
});

test("keeps an omitted download retry and imports it when returned with the same timestamp", async () => {
  const { atomd, settings, storage, handlers, downloads, saves } = vault();
  settings.attachments = true;
  const path = "Dinox/Hello.md";
  const imageUrl = "https://media.test/image.png";
  const remote = note({ contentMd: `![Image](${imageUrl})` });
  const download = handlers["atomd.files.download"];
  let attempts = 0;
  handlers["atomd.files.download"] = (data) => {
    if (++attempts === 1) throw new Error("Download unavailable");
    return download(data);
  };
  const requests: (string | null)[] = [];
  let listing = [remote];
  const network = syncRoute(({ since }) => { requests.push(since); return page(listing); });
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(attempts).toBe(1);
  expect(storage.get("retry")).toEqual(["n1"]);
  expect(atomd.notices[0].message).toContain("1 files couldn't be downloaded");
  const original = atomd.notes.get(path);
  expect(original).toContain(`![Image](${imageUrl})`);
  expect(original).toContain("updated: 2025-01-02T03:04:05");

  listing = [];
  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 2);
  expect(requests[1]).toBe("2025-02-01T00:00:00Z");
  expect(storage.get("retry")).toEqual(["n1"]);
  expect(attempts).toBe(1);
  expect(atomd.notices[1].message).toBe("Dinox import finished: 0 new · 0 updated · 1 to retry with Re-import everything");

  listing = [remote];
  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 3);
  expect(requests[2]).toBe("2025-02-01T00:00:00Z");
  expect(storage.get("retry")).toEqual([]);
  expect(attempts).toBe(2);
  expect(downloads.map(({ url }) => url)).toEqual([imageUrl]);
  expect(saves).toEqual([{ note: path, name: "image.png", from: downloads[0].to }]);
  expect(atomd.notes.get(path)).toContain("![Image](../Media/image.png)");
  expect(atomd.notices[2].message).toBe("Dinox import finished: 0 new · 1 updated");
});

test("preserves a concurrent edit, queues the conflict and syncs the remaining notes", async () => {
  const path = "Dinox/Hello.md";
  const original = '---\ndinox_id: "n1"\nupdated: 2024-01-01T00:00:00\n---\nold\n';
  const edited = original + "Concurrent local edit\n";
  const { atomd, storage, handlers } = vault({ [path]: original });
  const modify = handlers["atomd.vault.modify"];
  const writes: HostCalls["atomd.vault.modify"]["data"][] = [];
  handlers["atomd.vault.modify"] = (data) => {
    writes.push(data);
    if (data.path !== path) return modify(data);
    atomd.notes.set(path, edited);
    throw hostConflict();
  };
  const network = syncRoute(() => page([
    note({ contentMd: "Remote update" }),
    note({ noteId: "n2", title: "Next" }),
  ]));
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(writes.length).toBe(1);
  expect(writes[0]).toMatchObject({ path, ifHash: "test:" + original });
  expect(writes[0].text).toContain("Remote update");
  expect(atomd.notes.get(path)).toBe(edited);
  expect(atomd.notes.get("Dinox/Next.md")).toContain('dinox_id: "n2"');
  expect(storage.get("retry")).toEqual(["n1"]);
  expect(storage.get("state")).toMatchObject({ lastSync: "2025-02-01T00:00:00Z", total: 2 });
  expect(atomd.notices[0].message).toBe("Dinox import finished: 1 new · 0 updated · 1 changed meanwhile, left for next time · 1 to retry with Re-import everything");
});

test("retries a deferred parent link on full re-import and preserves the concurrent edit", async () => {
  const { atomd, storage, handlers } = vault();
  const child = note({ noteId: "c1", title: "Child", parentNoteId: "p1" });
  const parent = note({ noteId: "p1", title: "Parent" });
  const path = "Dinox/Child.md";
  const { frontmatter, body } = renderNote(child);
  const original = frontmatter + body;
  const edited = original + "Concurrent local edit\n";
  const modify = handlers["atomd.vault.modify"];
  const writes: HostCalls["atomd.vault.modify"]["data"][] = [];
  handlers["atomd.vault.modify"] = (data) => {
    writes.push(data);
    if (data.path !== path || writes.length !== 1) return modify(data);
    atomd.notes.set(path, edited);
    throw hostConflict();
  };
  const requests: (string | null)[] = [];
  const network = syncRoute(({ since }) => {
    requests.push(since);
    return page([child, parent]);
  });
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(writes.length).toBe(1);
  expect(writes[0]).toMatchObject({ path, ifHash: "test:" + original });
  expect(writes[0].text).toContain('parent: "[[Dinox/Parent]]"');
  expect(atomd.notes.get(path)).toBe(edited);
  expect(storage.get("retry")).toEqual([]);
  expect(storage.get("links")).toEqual([["c1", "p1"]]);
  expect(storage.get("state")).toMatchObject({ lastSync: "2025-02-01T00:00:00Z", total: 2 });
  expect(atomd.notices[0].message).toBe("Dinox import finished: 2 new · 0 updated");

  await atomd.command(app, "dinox-import.full");
  await app.waitUntil(() => atomd.notices.length === 2);
  expect(requests).toEqual([null, null]);
  const linked = frontmatter.replace("\n---\n", '\nparent: "[[Dinox/Parent]]"\n---\n')
    + body + "Concurrent local edit\n";
  expect(writes.length).toBe(2);
  expect(writes[1]).toMatchObject({ path, ifHash: "test:" + edited, text: linked });
  expect(atomd.notes.get(path)).toBe(linked);
  expect(storage.get("retry")).toEqual([]);
  expect(storage.get("links")).toEqual([]);
});

test("discards a queued parent link when Dinox removes the relationship", async () => {
  const { atomd, storage, handlers } = vault();
  const path = "Dinox/Child.md";
  const child = note({ noteId: "c1", title: "Child", parentNoteId: "p1" });
  const parent = note({ noteId: "p1", title: "Parent" });
  const updated = { ...child, parentNoteId: null, updatedAt: "2025-02-02 03:04:05" };
  const modify = handlers["atomd.vault.modify"];
  let conflict = true;
  handlers["atomd.vault.modify"] = (data) => {
    if (conflict && data.path === path && data.text.includes('parent: "[[Dinox/Parent]]"')) {
      conflict = false;
      atomd.notes.set(path, atomd.notes.get(path) + "Concurrent local edit\n");
      throw hostConflict();
    }
    return modify(data);
  };
  const network = syncRoute(({ since }) => page(since ? [updated] : [child, parent]));
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(storage.get("links")).toEqual([["c1", "p1"]]);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 2);
  const markdown = atomd.notes.get(path);
  expect(markdown).toContain("updated: 2025-02-02T03:04:05");
  expect(markdown).not.toContain("\nparent:");
  expect(storage.get("links")).toEqual([]);
});

test("an empty full listing never prompts to delete imported notes", async () => {
  const path = "Dinox/Hello.md";
  const original = '---\ndinox_id: "n1"\nupdated: 2024-01-01T00:00:00\n---\nold\n';
  const { atomd, deleted, handlers } = vault({ [path]: original });
  let prompts = 0;
  handlers["atomd.ui.confirm"] = () => { prompts++; return true; };
  const network = syncRoute(() => page([]));
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.full");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(atomd.notices[0].message).toBe("Dinox import finished: 0 new · 0 updated");
  expect(prompts).toBe(0);
  expect(deleted).toEqual([]);
  expect(atomd.notes.get(path)).toBe(original);
});

test("never adds a deferred parent link to a child marked ignore_sync", async () => {
  const path = "Dinox/Child.md";
  const original = '---\ndinox_id: "c1"\nupdated: 2024-01-01T00:00:00\nignore_sync: true\n---\nmine\n';
  const parent = '---\ndinox_id: "p1"\nupdated: 2025-01-02T03:04:05\n---\nParent\n';
  const { atomd, storage, handlers } = vault({ [path]: original, "Dinox/Parent.md": parent });
  storage.set("links", [["c1", "p1"]]);
  const modified: string[] = [];
  const modify = handlers["atomd.vault.modify"];
  handlers["atomd.vault.modify"] = (data) => { modified.push(data.path); return modify(data); };
  const network = syncRoute(() => page([
    note({ noteId: "c1", title: "Child", parentNoteId: "p1" }),
    note({ noteId: "p1", title: "Parent" }),
  ]));
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.sync");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(modified).toEqual([]);
  expect(atomd.notes.get(path)).toBe(original);
  expect(storage.get("links")).toEqual([]);
});

test("a full re-import links no child to a parent it deletes in the same run", async () => {
  const childPath = "Dinox/Child.md";
  const { frontmatter, body } = renderNote(note({ noteId: "c1", title: "Child", parentNoteId: "p1" }));
  const child = frontmatter + body;
  const { atomd, storage, deleted, handlers } = vault({
    [childPath]: child,
    "Dinox/Parent.md": '---\ndinox_id: "p1"\nupdated: 2025-01-02T03:04:05\n---\nParent\n',
  });
  storage.set("links", [["c1", "p1"]]);
  handlers["atomd.ui.confirm"] = () => true;
  const network = syncRoute(() => page([note({ noteId: "c1", title: "Child", parentNoteId: "p1" })]));
  using app = await open("./App.tsx", { host: atomd.host, network } as any);

  await atomd.command(app, "dinox-import.full");
  await app.waitUntil(() => atomd.notices.length === 1);
  expect(deleted).toEqual(["Dinox/Parent.md"]);
  expect(atomd.notes.get(childPath)).toBe(child);
  expect(atomd.notes.get(childPath)).not.toContain("\nparent:");
});
