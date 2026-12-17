// One pull from Dinox into the vault. Everything it touches goes through
// `Io`, so the same engine runs in atomd and in the tests.
import type { Box, Note, SyncPage, SyncRequest } from "./dinox";
import {
  DEFAULT_TEMPLATE, PARENT_KEY, baseFilename, frontmatterEntries, layoutSignature, localDay, noteContext, noteFolder,
  FORMAT, parseTime, previewOf, quotedEntry, remoteImages, renderTemplate, scopeIds, cleanImages, templateError,
  updateDaily, withEntries, withSuffix, fileNameOf, type DailyEntry, type DailyOptions, type Layout,
} from "./text";

/** What the plugin keeps of a note it synced (vault storage, `n/<noteId>`). */
export type Synced = {
  /** Where it wrote the file last. */
  p: string;
  /** The file's hash after that write: another hash means a local edit. */
  h: string;
  /** Dinox's `updatedAt` of what it wrote (`""`: write it again next time). */
  u: string;
  /** The user's own note, sent to Dinox: never moved or removed by a sync. */
  own?: true;
  /** Dinox's `updatedAt` of a version kept out by a local edit. */
  c?: string;
  /** The `FORMAT` it was written in (none: the first). */
  v?: number;
  /** Images and the recording it saved, by URL: their links. */
  f?: Record<string, string>;
};

export type Found = { path: string; ignore: boolean };

export type Settings = Layout & {
  template: string;
  ignoreKey: string;
  preserveKeys: string[];
  attachments: boolean;
  daily: (DailyOptions & { createIfMissing: boolean }) | null;
  /** Selected box ids, or null: every note. */
  scope: string[] | null;
};

export type State = { lastSync: string | null; signature: string };

export type Io = {
  fetchPage(req: SyncRequest): Promise<SyncPage>;
  fetchBoxes(): Promise<Box[]>;
  /** The vault's files with a note id in their front matter, by id;
   * null while atomd's index is still being built. */
  findIds(ignoreKey: string): Promise<Map<string, Found> | null>;
  read(path: string): Promise<{ text: string; hash: string } | null>;
  exists(path: string): Promise<boolean>;
  /** Makes the file and its folders; its hash. */
  create(path: string, text: string): Promise<string>;
  /** Replaces it, unless it changed from `ifHash` (rejects); its hash. */
  write(path: string, text: string, ifHash: string): Promise<string>;
  rename(from: string, to: string): Promise<string>;
  trash(path: string): Promise<void>;
  /** Saves the file at `url` as an attachment of note `path`; its link, or null. */
  attach(path: string, url: string, name: string): Promise<string | null>;
  /** The daily note of `day`'s path (made when `create`), or null. */
  daily(day: string, create: boolean): Promise<string | null>;
  confirm(count: number, examples: string[]): Promise<boolean>;
  progress(done: number): void;
};

export type Counts = {
  created: number; updated: number; moved: number; deleted: number; unchanged: number;
  ignored: number; conflicts: number; failed: number; failedFiles: number; daily: number;
};

export type Result = {
  counts: Counts;
  /** Records to keep (`null`: drop). */
  records: Map<string, Synced | null>;
  state: State;
  full: boolean;
  /** The ids of notes whose local edits kept Dinox's version out. */
  conflicts: string[];
  errors: string[];
};

export class ScopeEmpty extends Error {}
export class IndexNotReady extends Error {}
export class BadTemplate extends Error {}

type Run = {
  io: Io;
  s: Settings;
  records: Map<string, Synced>;
  changed: Map<string, Synced | null>;
  found: Map<string, Found>;
  inScope: Set<string> | null;
  taken: Set<string>;
  counts: Counts;
  conflicts: string[];
  errors: string[];
  children: { id: string; parent: string }[];
  daily: Map<string, { added: DailyEntry[]; removed: string[] }>;
};

const target = (path: string) => path.replace(/\.md$/i, "");

function setRecord(r: Run, id: string, rec: Synced | null) {
  r.changed.set(id, rec);
  if (rec) r.records.set(id, rec);
  else r.records.delete(id);
}

/** Where note `id` is now: the index (it follows renames), else its record. */
async function locate(r: Run, id: string): Promise<{ path: string; ignore: boolean } | null> {
  const found = r.found.get(id);
  if (found) return found;
  const rec = r.records.get(id);
  if (rec && (await r.io.exists(rec.p))) return { path: rec.p, ignore: false };
  return null;
}

/** A path for a new or moved note, ` (1a2b3c4d)` added when taken. */
async function freePath(r: Run, wanted: string, id: string, current?: string): Promise<string> {
  const short = id.replace(/-/g, "").slice(0, 8);
  for (let n = 0; n < 50; n++) {
    const path = n === 0 ? wanted : withSuffix(wanted, ` (${short})${n > 1 ? `-${n}` : ""}`);
    if (path === current) return path;
    if (!r.taken.has(path) && !(await r.io.exists(path))) return path;
  }
  return withSuffix(wanted, ` (${short}-${Date.now()})`);
}

function dayOf(note: Note): string | null {
  const created = parseTime(note.createTime);
  return created ? localDay(created) : null;
}

function dailyChange(r: Run, day: string | null) {
  if (!r.s.daily || !day) return null;
  let change = r.daily.get(day);
  if (!change) r.daily.set(day, (change = { added: [], removed: [] }));
  return change;
}

/** The note's file text: the template, images saved or their queries gone. */
async function render(r: Run, note: Note, path: string, rec: Synced | undefined): Promise<{ text: string; files?: Record<string, string> }> {
  let text = renderTemplate(r.s.template, noteContext(note));
  if (!r.s.attachments) return { text: cleanImages(text) };
  const files: Record<string, string> = { ...(rec?.f ?? {}) };
  const urls = [...remoteImages(note.content), ...(note.audioUrl ? [note.audioUrl] : [])];
  for (const url of urls) {
    let link: string | null | undefined = files[url];
    if (!link) {
      link = await r.io.attach(path, url, fileNameOf(url, url === note.audioUrl ? "m4a" : "png"));
      if (link) files[url] = link;
      else r.counts.failedFiles++;
    }
    if (link) text = text.split(url).join(link);
  }
  for (const url of Object.keys(files)) if (!urls.includes(url)) delete files[url];
  return { text: cleanImages(text), files: Object.keys(files).length ? files : undefined };
}

/** The user's own entries (`preserveKeys`), the parent's link and the
 * ignore key carried from the file as it is into the new text. */
function carry(r: Run, text: string, old: string | null, parent: string | null): string {
  const entries = new Map<string, string[] | null>();
  if (old) {
    const was = frontmatterEntries(old);
    for (const key of r.s.preserveKeys) {
      const lines = was.get(key);
      if (lines) entries.set(key, lines);
    }
    if (!parent && was.has(PARENT_KEY)) entries.set(PARENT_KEY, was.get(PARENT_KEY)!);
  }
  if (parent) entries.set(PARENT_KEY, quotedEntry(PARENT_KEY, `[[${target(parent)}]]`));
  return withEntries(text, entries);
}

async function remove(r: Run, note: Note) {
  const id = note.noteId;
  const rec = r.records.get(id);
  const at = await locate(r, id);
  // Only a file this plugin wrote goes: never the user's own note, never
  // one they changed since, never one marked to be left alone.
  if (at && rec && !rec.own && !at.ignore) {
    const now = await r.io.read(at.path);
    if (now && now.hash !== rec.h) {
      r.counts.conflicts++;
      r.conflicts.push(id);
      return;
    }
    await r.io.trash(at.path);
    r.found.delete(id);
    r.counts.deleted++;
    dailyChange(r, dayOf(note))?.removed.push(target(at.path));
  }
  if (rec) setRecord(r, id, null);
}

async function pull(r: Run, note: Note) {
  const id = note.noteId;
  if (note.isDel || note.outOfScope) return remove(r, note);
  const rec = r.records.get(id);
  const at = await locate(r, id);
  if (at?.ignore) {
    r.counts.ignored++;
    return;
  }
  const parentAt = note.parentNoteId ? await locate(r, note.parentNoteId) : null;
  if (note.parentNoteId) r.children.push({ id, parent: note.parentNoteId });

  if (!at) {
    // New: in its layout folder, or a child card beside its parent.
    const folder = parentAt ? parentAt.path.split("/").slice(0, -1).join("/") : noteFolder(note, r.s, r.inScope);
    const name = `${baseFilename(note, r.s)}.md`;
    const path = await freePath(r, folder ? `${folder}/${name}` : name, id);
    r.taken.add(path);
    const first = carry(r, cleanImages(renderTemplate(r.s.template, noteContext(note))), null, parentAt?.path ?? null);
    let hash = await r.io.create(path, first);
    let files: Record<string, string> | undefined;
    if (r.s.attachments && (note.audioUrl || remoteImages(note.content).length)) {
      // An attachment needs its note to be there first.
      const done = await render(r, note, path, undefined);
      files = done.files;
      const text = carry(r, done.text, null, parentAt?.path ?? null);
      if (text !== first) hash = await r.io.write(path, text, hash);
    }
    r.found.set(id, { path, ignore: false });
    setRecord(r, id, { p: path, h: hash, u: note.updateTime, v: FORMAT, ...(files ? { f: files } : {}) });
    r.counts.created++;
    if (!note.parentNoteId) dailyChange(r, dayOf(note))?.added.push({ target: target(path), title: note.title.trim() || undefined, preview: previewOf(first) });
    return;
  }

  const now = await r.io.read(at.path);
  if (!now) throw new Error(`cannot read ${at.path}`);
  if (rec && rec.u && rec.u === note.updateTime && rec.h === now.hash && rec.p === at.path && (rec.v ?? 1) === FORMAT) {
    r.counts.unchanged++;
    return;
  }
  if (rec && rec.h !== now.hash) {
    // Edited here since the last sync: kept; Dinox's version waits.
    r.counts.conflicts++;
    r.conflicts.push(id);
    if (rec.c !== note.updateTime) setRecord(r, id, { ...rec, c: note.updateTime });
    return;
  }

  // Moves along when its box, type or name changed, unless the user
  // moved it (it isn't where the plugin put it) or it is their own.
  let path = at.path;
  if (rec && !rec.own && rec.p === at.path) {
    const folder = parentAt ? parentAt.path.split("/").slice(0, -1).join("/") : noteFolder(note, r.s, r.inScope);
    const name = `${baseFilename(note, r.s)}.md`;
    const wanted = await freePath(r, folder ? `${folder}/${name}` : name, id, at.path);
    if (wanted !== at.path) {
      path = await r.io.rename(at.path, wanted);
      r.taken.add(path);
      r.found.set(id, { path, ignore: false });
      r.counts.moved++;
    }
  }
  const done = await render(r, note, path, rec);
  const text = carry(r, done.text, now.text, parentAt?.path ?? null);
  const hash = text === now.text ? now.hash : await r.io.write(path, text, now.hash);
  setRecord(r, id, { p: path, h: hash, u: note.updateTime, v: FORMAT, ...(rec?.own ? { own: true as const } : {}), ...(done.files ? { f: done.files } : {}) });
  r.counts.updated++;
  if (!note.parentNoteId) dailyChange(r, dayOf(note))?.added.push({ target: target(path), title: note.title.trim() || undefined, preview: previewOf(text) });
}

/** Child cards whose parent came later in the run: beside it, linked to it. */
async function placeChildren(r: Run) {
  for (const { id, parent } of r.children) {
    const rec = r.records.get(id);
    const child = r.found.get(id);
    const to = await locate(r, parent);
    if (!rec || !child || !to || rec.own || child.ignore || rec.p !== child.path) continue;
    try {
      const dir = to.path.split("/").slice(0, -1).join("/");
      let path = child.path;
      if (path.split("/").slice(0, -1).join("/") !== dir) {
        const name = path.split("/").pop()!;
        path = await r.io.rename(path, await freePath(r, dir ? `${dir}/${name}` : name, id, path));
        r.found.set(id, { path, ignore: false });
      }
      const now = await r.io.read(path);
      if (!now || now.hash !== rec.h) continue;
      const text = withEntries(now.text, new Map([[PARENT_KEY, quotedEntry(PARENT_KEY, `[[${target(to.path)}]]`)]]));
      const hash = text === now.text ? now.hash : await r.io.write(path, text, now.hash);
      setRecord(r, id, { ...rec, p: path, h: hash });
    } catch (e) {
      r.errors.push(`${child.path}: ${e instanceof Error ? e.message : e}`);
    }
  }
}

async function writeDaily(r: Run) {
  if (!r.s.daily) return;
  for (const [day, change] of r.daily) {
    try {
      const path = await r.io.daily(day, r.s.daily.createIfMissing && change.added.length > 0);
      if (!path) continue;
      const now = await r.io.read(path);
      if (!now) continue;
      const text = updateDaily(now.text, change.added, change.removed, r.s.daily);
      if (text !== null) {
        await r.io.write(path, text, now.hash);
        r.counts.daily++;
      }
    } catch (e) {
      r.errors.push(`${day}: ${e instanceof Error ? e.message : e}`);
    }
  }
}

/** Pulls what changed in Dinox since `state` (everything, when `full` or
 * when the layout or scope changed). */
export async function pullAll(io: Io, s: Settings, state: State, records: Map<string, Synced>, full: boolean): Promise<Result> {
  const bad = templateError(s.template || DEFAULT_TEMPLATE);
  if (bad) throw new BadTemplate(bad);
  const boxes = s.scope || s.boxFolders ? await io.fetchBoxes() : null;
  let boxIds: string[] | null = null;
  let inScope: Set<string> | null = null;
  if (s.scope) {
    const known = new Set((boxes ?? []).map((b) => b.id));
    boxIds = s.scope.filter((id) => known.has(id));
    // No box left would read as "every note left the scope".
    if (!boxIds.length) throw new ScopeEmpty();
    inScope = scopeIds(boxIds, boxes ?? []);
  }
  const found = await io.findIds(s.ignoreKey);
  if (!found) throw new IndexNotReady();

  const signature = layoutSignature(s, boxIds, boxes);
  const isFull = full || !state.lastSync || state.signature !== signature;
  const since = isFull ? null : state.lastSync;
  const r: Run = {
    io, s: { ...s, template: s.template || DEFAULT_TEMPLATE }, records, changed: new Map(), found, inScope, taken: new Set(),
    counts: { created: 0, updated: 0, moved: 0, deleted: 0, unchanged: 0, ignored: 0, conflicts: 0, failed: 0, failedFiles: 0, daily: 0 },
    conflicts: [], errors: [], children: [], daily: new Map(),
  };

  const returned = new Set<string>();
  let newest: string | null = null;
  let cursor: string | null = null;
  const seen = new Set<string>();
  let done = 0;
  do {
    const page: SyncPage = await io.fetchPage({ since, cursor, includeDeleted: !isFull, boxIds });
    for (const note of page.notes) {
      // Newest change first: the first note's time is where the next sync starts.
      newest ??= note.updateTime || null;
      if (!note.isDel && !note.outOfScope) returned.add(note.noteId);
      try {
        await pull(r, note);
      } catch (e) {
        r.counts.failed++;
        r.errors.push(`${note.title || note.noteId}: ${e instanceof Error ? e.message : e}`);
      }
      io.progress(++done);
    }
    if (page.hasMore && !page.nextCursor) throw new Error("the server said there is more but gave no cursor");
    if (page.nextCursor && seen.has(page.nextCursor)) throw new Error("the server repeated a cursor");
    if (page.nextCursor) seen.add(page.nextCursor);
    cursor = page.hasMore ? page.nextCursor : null;
  } while (cursor);

  await placeChildren(r);
  await writeDaily(r);

  // A full pass saw every note in scope: the synced files it didn't bring
  // were deleted or left the scope. Removing files waits for a yes.
  if (isFull && returned.size > 0) {
    const stale: [string, string][] = [];
    for (const [id, rec] of r.records) {
      if (returned.has(id) || rec.own) continue;
      const at = await locate(r, id);
      if (!at) setRecord(r, id, null);
      else if (!at.ignore) {
        const now = await io.read(at.path);
        if (now?.hash === rec.h) stale.push([id, at.path]);
      }
    }
    if (stale.length && (await io.confirm(stale.length, stale.slice(0, 3).map(([, p]) => p.split("/").pop()!.replace(/\.md$/i, ""))))) {
      for (const [id, path] of stale) {
        await io.trash(path);
        setRecord(r, id, null);
        r.counts.deleted++;
      }
    }
  }

  // A note that failed is pulled again next time: the start stays put.
  const advance = r.counts.failed === 0;
  const lastSync = advance && newest ? (parseTime(newest)?.toISOString() ?? state.lastSync) : state.lastSync;
  return {
    counts: r.counts,
    records: r.changed,
    state: { lastSync, signature: advance ? signature : state.signature },
    full: isFull,
    conflicts: r.conflicts,
    errors: r.errors,
  };
}
