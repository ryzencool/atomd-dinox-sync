// Dinox import: pulls the user's Dinox notes into the vault through
// Dinox's OpenAPI (the API token from Dinox → Settings → Sync settings).
// The first run imports everything; later runs pull what changed since.
import { call, confirm, getSettings, notify, onCommand, onSettingsOpened, onViewEvent, post, t } from "./atomd";
import "./atomd-assets";
import {
  DinoxError,
  type DinoxNote,
  fetchPage,
  fileNameOf,
  ID_KEYS,
  normalizeTime,
  notePathBase,
  PAGE_SIZE,
  remoteImages,
  renderNote,
} from "./src/dinox";

type Settings = {
  token: string;
  folder: string;
  boxFolders: boolean;
  attachments: boolean;
  deletions: boolean;
};

/** Kept with the vault, so another device that syncs it picks up after this one. */
type State = { lastSync: string | null; lastRun: string | null; total: number };
const STATE_KEY = "state";

type Known = { path: string; updated: string | null; ignore: boolean };

type Counts = {
  created: number; updated: number; unchanged: number; deleted: number; skipped: number;
  conflicts: number; failedFiles: number; pending: number;
};

/** Per run: notes whose downloads failed (retried next run, kept under
 * `retry`), and each note's downloaded files by URL (`files/<id>`). */
type Run = { retry: Set<string>; failed: Set<string> };
const RETRY_KEY = "retry";
/** Parent links that couldn't be added (the child was being edited): only the link is retried. */
const LINKS_KEY = "links";

let running = false;

async function readState(): Promise<State> {
  const v = (await call("atomd.storage.get", { scope: "vault", key: STATE_KEY })) as State | null;
  return { lastSync: v?.lastSync ?? null, lastRun: v?.lastRun ?? null, total: v?.total ?? 0 };
}

const writeState = (state: State) => call("atomd.storage.set", { scope: "vault", key: STATE_KEY, value: state });

const status = (text: string | null) => post("atomd.ui.status", { id: "dinox", text, icon: "rotate" });

/** The vault's notes that came from Dinox, by Dinox id, from atomd's index
 * (so a note the user moved or renamed is still found). `null` while the
 * index is still being built. */
async function knownNotes(): Promise<Map<string, Known> | null> {
  const known = new Map<string, Known>();
  for (const key of ID_KEYS) {
    for (let offset = 0; ; offset += 1000) {
      const { rows, total, ready } = await call("atomd.metadata.query", {
        where: { field: `frontmatter.${key}`, op: "exists" },
        select: [`frontmatter.${key}`, "frontmatter.updated", "frontmatter.ignore_sync"],
        limit: 1000,
        offset,
      });
      if (!ready) return null;
      for (const row of rows) {
        const id = row.frontmatter?.[key];
        if (typeof id !== "string" || !id || known.has(id)) continue;
        const updated = row.frontmatter?.updated;
        known.set(id, {
          path: row.path,
          updated: updated == null ? null : normalizeTime(String(updated)),
          ignore: row.frontmatter?.ignore_sync === true,
        });
      }
      if (offset + rows.length >= total || rows.length === 0) break;
    }
  }
  return known;
}

async function exists(path: string) {
  return (await call("atomd.vault.stat", { path })) != null;
}

async function freePath(base: string, taken: Set<string>): Promise<string> {
  for (let n = 1; ; n++) {
    const path = n === 1 ? `${base}.md` : `${base} (${n}).md`;
    if (!taken.has(path) && !(await exists(path))) return path;
  }
}

/** The vault path a link from the note at `path` leads to. */
function resolveLink(path: string, link: string): string {
  let target = link;
  try {
    target = decodeURIComponent(link);
  } catch {}
  const parts = path.split("/").slice(0, -1);
  for (const seg of target.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg && seg !== ".") parts.push(seg);
  }
  return parts.join("/");
}

let downloads = 0;

/** Saves the file at `url` as an attachment of the note at `path` and
 * answers its link from the note; `saved` (by URL) holds the links of
 * earlier runs, reused while their file is still there. `null` when it
 * couldn't be fetched. */
async function attach(path: string, url: string, fallbackExt: string, saved: Record<string, string>): Promise<string | null> {
  const before = saved[url];
  if (before && (await exists(resolveLink(path, before)))) return before;
  const name = fileNameOf(url, fallbackExt);
  try {
    const to = `downloads/${downloads++ % 8}-${name}`;
    await call("atomd.files.download", { url, to }, { timeout: 0 });
    const { link } = await call("atomd.attachments.save", { note: path, name, from: to }, { timeout: 0 });
    saved[url] = link;
    return link;
  } catch (e) {
    console.warn(`dinox-import: could not download ${url}: ${e}`);
    return null;
  }
}

/** The note's Markdown with its images and recording saved in the vault. */
async function localize(path: string, note: DinoxNote, parent: string | null, counts: Counts, run: Run) {
  const key = `files/${note.noteId}`;
  const saved = ((await call("atomd.storage.get", { scope: "vault", key })) ?? {}) as Record<string, string>;
  const was = JSON.stringify(saved);
  let failed = 0;
  let audio: string | null = null;
  if (note.audioUrl) {
    const link = await attach(path, note.audioUrl, "m4a", saved);
    if (link) audio = `![](${link})`;
    else failed++;
  }
  let { frontmatter, body } = renderNote(note, { parent, audio });
  for (const url of remoteImages(note.contentMd || "")) {
    const link = await attach(path, url, "png", saved);
    if (link) body = body.split(url).join(link);
    else failed++;
  }
  if (JSON.stringify(saved) !== was) await call("atomd.storage.set", { scope: "vault", key, value: saved });
  if (failed) run.failed.add(note.noteId);
  counts.failedFiles += failed;
  return frontmatter + body;
}

function parentPath(note: DinoxNote, known: Map<string, Known>): string | null {
  const p = note.parentNoteId ? known.get(note.parentNoteId) : undefined;
  return p ? p.path.replace(/\.md$/i, "") : null;
}

async function importNote(
  note: DinoxNote,
  settings: Settings,
  known: Map<string, Known>,
  taken: Set<string>,
  orphans: [string, string][],
  counts: Counts,
  run: Run,
) {
  const existing = known.get(note.noteId);
  if (note.isDel || note.outOfScope) {
    if (existing && settings.deletions && !existing.ignore) {
      await call("atomd.vault.delete", { path: existing.path });
      known.delete(note.noteId);
      counts.deleted++;
    }
    return;
  }
  if (existing?.ignore) {
    counts.skipped++;
    return;
  }
  const updated = normalizeTime(note.updatedAt);
  if (existing && updated && existing.updated === updated && !run.retry.has(note.noteId)) {
    counts.unchanged++;
    return;
  }
  const parent = parentPath(note, known);
  if (note.parentNoteId && !parent) orphans.push([note.noteId, note.parentNoteId]);

  let path: string;
  let ifHash: string | undefined;
  if (existing) {
    path = existing.path;
    // Guards an edit the user is typing into it right now.
    ifHash = (await call("atomd.vault.read", { path })).hash;
  } else {
    path = await freePath(notePathBase(note, settings), taken);
    const { frontmatter, body } = renderNote(note, { parent });
    // An attachment needs its note to exist first.
    await call("atomd.vault.create", { path, markdown: frontmatter + body });
    taken.add(path);
  }
  let text: string | null = null;
  if (settings.attachments) text = await localize(path, note, parent, counts, run);
  else if (existing) {
    const { frontmatter, body } = renderNote(note, { parent });
    text = frontmatter + body;
  }
  if (text != null) {
    try {
      await call("atomd.vault.modify", { path, text, ifHash });
    } catch (e) {
      // atomd rejects with a message; NSH gives it its own code.
      const err = e as { code?: string; message?: string };
      if (!`${err?.code ?? ""} ${err?.message ?? e}`.includes("ERR_CONFLICT")) throw e;
      // Changed while we worked: left as it is, tried again next run.
      run.failed.add(note.noteId);
      counts.conflicts++;
      return;
    }
  }
  known.set(note.noteId, { path, updated, ignore: false });
  if (existing) counts.updated++;
  else counts.created++;
}

/** Child cards whose parent came later in the run get their `parent` link. */
async function linkOrphans(orphans: [child: string, parent: string][], known: Map<string, Known>, seen: Map<string, string | null>) {
  // A queued link stays while this run didn't bring its child or brought it with the same parent.
  const queued = ((await call("atomd.storage.get", { scope: "vault", key: LINKS_KEY })) ?? []) as [string, string][];
  const stored = queued.filter(([child, parent]) => !seen.has(child) || seen.get(child) === parent);
  const later: [string, string][] = [];
  const pairs = new Map([...stored, ...orphans].map(([c, p]) => [c, p] as [string, string]));
  for (const [childId, parentId] of pairs) {
    const child = known.get(childId);
    const parent = known.get(parentId);
    if (!child || child.ignore) continue;
    if (!parent) {
      later.push([childId, parentId]);
      continue;
    }
    const { markdown, hash } = await call("atomd.vault.read", { path: child.path });
    const end = markdown.startsWith("---\n") ? markdown.indexOf("\n---", 3) : -1;
    if (end < 0 || /^parent:/m.test(markdown.slice(0, end))) continue;
    const link = `parent: ${JSON.stringify(`[[${parent.path.replace(/\.md$/i, "")}]]`)}`;
    const text = `${markdown.slice(0, end)}\n${link}${markdown.slice(end)}`;
    try {
      await call("atomd.vault.modify", { path: child.path, text, ifHash: hash });
    } catch {
      // Being edited: only the link is tried again next run.
      later.push([childId, parentId]);
    }
  }
  if (later.length || queued.length) {
    await call("atomd.storage.set", { scope: "vault", key: LINKS_KEY, value: later.slice(0, 5000) });
  }
}

async function sync(full: boolean) {
  if (running) {
    notify(t("notice.running"));
    return;
  }
  const settings = await getSettings<Settings>();
  if (!settings.token?.trim()) {
    notify(t("notice.noToken"));
    return;
  }
  running = true;
  const counts: Counts = { created: 0, updated: 0, unchanged: 0, deleted: 0, skipped: 0, conflicts: 0, failedFiles: 0, pending: 0 };
  try {
    status(t("status.preparing"));
    const known = await knownNotes();
    if (!known) {
      notify(t("notice.indexing"));
      return;
    }
    const state = await readState();
    const retry = ((await call("atomd.storage.get", { scope: "vault", key: RETRY_KEY })) ?? []) as string[];
    const run: Run = { retry: new Set(retry), failed: new Set() };
    const since = full ? null : state.lastSync;
    /** Each note this run brought, with its parent card. */
    const seen = new Map<string, string | null>();
    const taken = new Set<string>();
    const orphans: [string, string][] = [];
    let cursor: string | null = null;
    let serverTime: string | null = null;
    let done = 0;
    for (;;) {
      const page = await fetchPage(settings.token, {
        since,
        cursor,
        limit: PAGE_SIZE,
        includeDeleted: since != null,
        boxIds: null,
        scopeTombstones: true,
      });
      serverTime ??= page.serverTime;
      for (const note of page.notes) {
        seen.set(note.noteId, note.isDel || note.outOfScope ? null : (note.parentNoteId ?? null));
        await importNote(note, settings, known, taken, orphans, counts, run);
        run.retry.delete(note.noteId);
        status(t("status.progress", { count: ++done }));
      }
      if (!page.hasMore || !page.nextCursor) break;
      cursor = page.nextCursor;
    }

    // Notes to retry that this pull didn't bring (unchanged in Dinox) are
    // fetched through a full pull; until then they stay on the list.
    for (const id of run.retry) if (known.has(id)) run.failed.add(id);
    await call("atomd.storage.set", { scope: "vault", key: RETRY_KEY, value: [...run.failed].slice(0, 5000) });
    counts.pending = run.failed.size;

    // A full pull has no tombstones: notes gone from Dinox are the ones it didn't list.
    // An empty listing is far more likely a fault than a deleted account.
    if (full && settings.deletions && seen.size > 0) {
      const gone = [...known.entries()].filter(([id, k]) => !seen.has(id) && !k.ignore);
      if (gone.length > 0) {
        const ok = await confirm(t("confirm.deleteTitle", { count: gone.length }), {
          message: t("confirm.deleteMessage"),
          confirmLabel: t("confirm.delete"),
          danger: true,
        });
        if (ok) {
          for (const [id, k] of gone) {
            await call("atomd.vault.delete", { path: k.path });
            known.delete(id);
            counts.deleted++;
          }
        }
      }
    }

    // After deletions, so no link points at a note just removed.
    await linkOrphans(orphans, known, seen);

    await writeState({ lastSync: serverTime ?? state.lastSync, lastRun: new Date().toISOString(), total: known.size });
    notify(summary(counts));
  } catch (e) {
    if (e instanceof DinoxError && e.auth) notify(t("notice.badToken"));
    else notify(t("notice.failed", { error: e instanceof Error ? e.message : String(e) }));
    // What was imported stays; the next run pulls the rest (lastSync is unchanged).
  } finally {
    running = false;
    status(null);
    void drawSettings();
  }
}

function summary(c: Counts) {
  const parts = [t("summary.created", { count: c.created }), t("summary.updated", { count: c.updated })];
  if (c.deleted) parts.push(t("summary.deleted", { count: c.deleted }));
  if (c.skipped) parts.push(t("summary.skipped", { count: c.skipped }));
  if (c.conflicts) parts.push(t("summary.conflicts", { count: c.conflicts }));
  if (c.failedFiles) parts.push(t("summary.failedFiles", { count: c.failedFiles }));
  if (c.pending) parts.push(t("summary.pending", { count: c.pending }));
  return t("summary.done", { details: parts.join(" · ") });
}

async function drawSettings() {
  const state = await readState();
  const last = state.lastRun ? normalizeTime(state.lastRun)?.replace("T", " ") : null;
  post("atomd.ui.render", {
    view: "settings",
    content: {
      body: [
        { type: "text", text: last ? t("settings.lastRun", { time: last, count: state.total }) : t("settings.never"), tone: "muted" },
        {
          type: "row",
          children: [
            { type: "button", id: "sync", label: t("command.sync"), variant: "primary" },
            { type: "button", id: "full", label: t("command.full") },
          ],
        },
        { type: "text", text: t("settings.help"), tone: "faint", size: "xs" },
      ],
    },
  });
}

onCommand((id) => {
  if (id === "dinox-import.sync") void sync(false);
  else if (id === "dinox-import.full") void sync(true);
});
onSettingsOpened(drawSettings);
onViewEvent((e) => {
  if (e.view !== "settings" || e.action !== "press") return;
  if (e.id === "sync") void sync(false);
  else if (e.id === "full") void sync(true);
});
