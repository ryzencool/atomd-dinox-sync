// Dinox sync: pulls Dinox notes into the vault (only what changed since
// the last sync), and sends notes and selections back to Dinox.
import { signal } from "nsh";
import {
  Alert, Button, Checkbox, Column, Heading, Row, Select, Separator, Switch, Text, Textarea, call,
  t, dialog, vault, settings, toast, commands, workspace, editor, statusBar,
} from "atomd";
// Ships manifest.json, the icon and the translations in the package.
import "./atomd/assets";
import { DinoxError, createNote, fetchBoxes, fetchPage, updateNote, type Box } from "./src/dinox";
import { BadTemplate, IndexNotReady, ScopeEmpty, pullAll, type Found, type Io, type Result, type Settings, type State, type Synced } from "./src/sync";
import { DEFAULT_TEMPLATE, ID_KEYS, PARENT_KEY, frontmatterEntries, localStamp, scalar, splitFrontmatter, tagsOf, templateError } from "./src/text";

// ------------------------------------------------------------ settings and data

type Options = {
  token: string; autoSync: boolean; dir: string;
  filenameFormat: Settings["filenameFormat"]; filenameTemplate: string; fileLayout: Settings["fileLayout"];
  typeFolders: boolean; noteFolder: string; materialFolder: string; boxFolders: boolean;
  attachments: boolean; ignoreKey: string; preserveKeys: string;
  daily: boolean; dailyHeading: string; dailyInsert: "top" | "bottom"; dailyLinkStyle: "wikilink" | "embed";
  dailyPreview: boolean; dailyCreate: boolean;
};

type Scope = { enabled: boolean; ids: string[] };
type Kept = State & { lastRun: string | null; total: number };

const vaultScope = { scope: "vault" as const };
const get = <T,>(key: string) => call("atomd.storage.get", { key, ...vaultScope }) as Promise<T | null>;
const set = (key: string, value: unknown) => call("atomd.storage.set", { key, value, ...vaultScope });

const readKept = async (): Promise<Kept> => ({ lastSync: null, signature: "", lastRun: null, total: 0, ...(await get<Kept>("state")) });
const readScope = async (): Promise<Scope> => ({ enabled: false, ids: [], ...(await get<Scope>("scope")) });
const readTemplate = async () => (await get<string>("template")) || DEFAULT_TEMPLATE;

/** Every note the plugin synced, by Dinox id (`n/<id>`). */
async function readRecords(): Promise<Map<string, Synced>> {
  const out = new Map<string, Synced>();
  for (let after: string | undefined; ; ) {
    const { entries, next } = await call("atomd.storage.list", { prefix: "n/", values: true, limit: 1000, ...(after ? { after } : {}), ...vaultScope });
    for (const e of entries) out.set(e.key.slice(2), e.value as Synced);
    if (!next) return out;
    after = next;
  }
}

async function saveRecords(changes: Map<string, Synced | null>) {
  const ops = [...changes].map(([id, rec]) => (rec ? { op: "set" as const, key: `n/${id}`, value: rec } : { op: "delete" as const, key: `n/${id}` }));
  for (let i = 0; i < ops.length; i += 500) await call("atomd.storage.batch", { ops: ops.slice(i, i + 500), ...vaultScope });
}

async function syncSettings(o: Options): Promise<Settings> {
  const scope = await readScope();
  return {
    dir: o.dir, fileLayout: o.fileLayout, filenameFormat: o.filenameFormat, filenameTemplate: o.filenameTemplate,
    typeFolders: o.typeFolders, noteFolder: o.noteFolder, materialFolder: o.materialFolder, boxFolders: o.boxFolders,
    template: await readTemplate(),
    ignoreKey: o.ignoreKey.trim() || "ignore_sync",
    preserveKeys: o.preserveKeys.split(/[,\n\r]+/).map((k) => k.trim()).filter((k) => k && !(ID_KEYS as readonly string[]).includes(k)),
    attachments: o.attachments,
    daily: o.daily ? { heading: o.dailyHeading, insertTo: o.dailyInsert, linkStyle: o.dailyLinkStyle, preview: o.dailyPreview, createIfMissing: o.dailyCreate } : null,
    scope: scope.enabled ? scope.ids : null,
  };
}

// ------------------------------------------------------------ the vault, for the engine

const isConflict = (e: unknown) => {
  const err = e as { code?: string; message?: string };
  return `${err?.code ?? ""} ${err?.message ?? e}`.includes("ERR_CONFLICT");
};

let downloads = 0;

function vaultIo(token: string, progress: (n: number) => void): Io {
  return {
    fetchPage: (req) => fetchPage(token, req),
    fetchBoxes: () => fetchBoxes(token),
    async findIds(ignoreKey) {
      const found = new Map<string, Found>();
      const fields = ID_KEYS.map((k) => `frontmatter.${k}` as const);
      for (let cursor: string | null = null; ; ) {
        const page = await vault.queryFiles({
          where: { or: fields.map((field) => ({ field, op: "exists" as const })) },
          select: ["path", ...fields, `frontmatter.${ignoreKey}`],
          limit: 1000,
          cursor,
        });
        if (!page.ready) return null;
        for (const row of page.rows) {
          const fm = (row as { frontmatter?: Record<string, unknown> }).frontmatter ?? {};
          const id = ID_KEYS.map((k) => fm[k]).find((v) => typeof v === "string" && v.trim());
          if (typeof id === "string" && !found.has(id.trim())) found.set(id.trim(), { path: row.path, ignore: fm[ignoreKey] === true });
        }
        if (!page.next) return found;
        cursor = page.next;
      }
    },
    async read(path) {
      try {
        const file = await vault.read(path);
        return { text: file.text ?? "", hash: file.hash };
      } catch {
        return null;
      }
    },
    exists: async (path) => (await call("atomd.vault.stat", { path })) != null,
    create: async (path, text) => (await vault.create(path, { text })).hash,
    write: async (path, text, ifHash) => (await vault.write(path, { text }, ifHash)).hash,
    rename: async (from, to) => (await vault.rename(from, to)).path,
    trash: (path) => vault.delete(path).then(() => undefined),
    async attach(path, url, name) {
      try {
        const to = `downloads/${downloads++ % 8}-${name}`;
        await call("atomd.data.download", { url, to }, { timeout: 0 });
        return (await call("atomd.vault.attach", { to: path, name, from: to }, { timeout: 0 })).link;
      } catch (e) {
        console.warn(`dinox-sync: could not download ${url}: ${e}`);
        return null;
      }
    },
    async daily(day, create) {
      const note = await call("atomd.vault.periodicFile", { period: "day", date: day, create });
      return note?.exists ? note.path : null;
    },
    confirm: (count, examples) =>
      dialog.confirm(t("confirm.removeTitle", { count }), { message: t("confirm.removeMessage", { examples: examples.join("、") }), confirmLabel: t("confirm.remove"), danger: true }),
    progress,
  };
}

// ------------------------------------------------------------ pulling

let running = false;
const lastResult = signal<string | null>(null);

const showStatus = (text?: string) => statusBar.set(text ?? t("status.idle"), { tooltip: t("status.tooltip"), icon: "refresh" });

function summary(r: Result): string {
  const c = r.counts;
  const parts = [t("summary.created", { count: c.created }), t("summary.updated", { count: c.updated })];
  if (c.moved) parts.push(t("summary.moved", { count: c.moved }));
  if (c.deleted) parts.push(t("summary.deleted", { count: c.deleted }));
  if (c.ignored) parts.push(t("summary.ignored", { count: c.ignored }));
  if (c.conflicts) parts.push(t("summary.conflicts", { count: c.conflicts }));
  if (c.daily) parts.push(t("summary.daily", { count: c.daily }));
  if (c.failedFiles) parts.push(t("summary.failedFiles", { count: c.failedFiles }));
  if (c.failed) parts.push(t("summary.failed", { count: c.failed }));
  return t(r.full ? "summary.full" : "summary.done", { details: parts.join(" · ") });
}

async function sync(full: boolean, quiet = false) {
  if (running) return quiet || toast.show(t("notice.running"));
  const o = await settings.get<Options>();
  if (!o.token?.trim()) return quiet || toast.show(t("notice.noToken"));
  running = true;
  showStatus(t("status.syncing", { count: 0 }));
  try {
    const kept = await readKept();
    const records = await readRecords();
    const result = await pullAll(vaultIo(o.token, (n) => showStatus(t("status.syncing", { count: n }))), await syncSettings(o), kept, records, full);
    await saveRecords(result.records);
    await set("state", { ...result.state, lastRun: new Date().toISOString(), total: records.size } satisfies Kept);
    for (const e of result.errors.slice(0, 20)) console.warn(`dinox-sync: ${e}`);
    const text = summary(result);
    lastResult.set(text);
    if (!quiet || result.counts.created + result.counts.updated + result.counts.deleted + result.counts.failed > 0) toast.show(text);
  } catch (e) {
    const message =
      e instanceof DinoxError && e.auth ? t("notice.badToken")
      : e instanceof ScopeEmpty ? t("notice.scopeEmpty")
      : e instanceof IndexNotReady ? t("notice.indexing")
      : e instanceof BadTemplate ? t("notice.badTemplate", { error: e.message })
      : t("notice.failed", { error: e instanceof Error ? e.message : String(e) });
    lastResult.set(message);
    toast.show(message);
  } finally {
    running = false;
    showStatus();
  }
}

/** The next sync starts `days` ago (null: pulls everything). */
async function resetTo(days: number | null) {
  const kept = await readKept();
  const lastSync = days == null ? null : new Date(Date.now() - days * 86_400_000).toISOString();
  await set("state", { ...kept, lastSync, signature: days == null ? "" : kept.signature });
  toast.show(t("notice.reset"));
}

// ------------------------------------------------------------ pushing

/** The note a command is about: its menu's, else the open one. */
async function noteOf(path: string | null): Promise<{ path: string; text: string; hash: string } | null> {
  const p = path ?? (await editor.read())?.path ?? null;
  if (!p || !/\.md$/i.test(p)) return null;
  const file = await vault.read(p);
  return { path: p, text: file.text ?? "", hash: file.hash };
}

const idOf = (text: string) => {
  const fm = frontmatterEntries(text);
  return ID_KEYS.map((k) => scalar(fm, k)).find(Boolean) ?? null;
};

/** After a push, Dinox's next version of the note is the one to keep. */
async function pushed(id: string, path: string, hash: string, own: boolean) {
  const rec = await get<Synced>(`n/${id}`);
  const next: Synced = rec ? { ...rec, p: path, h: hash, u: "" } : { p: path, h: hash, u: "", ...(own ? { own: true as const } : {}) };
  delete next.c;
  await set(`n/${id}`, next);
}

function failText(e: unknown) {
  if (e instanceof DinoxError && e.auth) return t("notice.badToken");
  return e instanceof Error ? e.message : String(e);
}

async function pushNote(path: string | null) {
  const { token } = await settings.get<Options>();
  if (!token?.trim()) return toast.show(t("notice.noToken"));
  const note = await noteOf(path);
  if (!note) return toast.show(t("notice.noNote"));
  const id = idOf(note.text);
  if (!id) return toast.show(t("notice.pushNoId"));
  const fm = frontmatterEntries(note.text);
  const name = note.path.split("/").pop()!.replace(/\.md$/i, "");
  // A child card has no title of its own in Dinox.
  const title = fm.has(PARENT_KEY) ? "" : scalar(fm, "title") || name;
  try {
    await updateNote(token, { noteId: id, title, contentMd: splitFrontmatter(note.text).body.trim(), tags: tagsOf(note.text) });
    await pushed(id, note.path, note.hash, false);
    toast.show(t("notice.pushed", { id: id.slice(0, 8) }));
  } catch (e) {
    toast.show(t("notice.pushFailed", { error: failText(e) }));
  }
}

async function createInDinox(path: string | null) {
  const { token } = await settings.get<Options>();
  if (!token?.trim()) return toast.show(t("notice.noToken"));
  const note = await noteOf(path);
  if (!note) return toast.show(t("notice.noNote"));
  if (idOf(note.text)) return toast.show(t("notice.createHasId"));
  const fm = frontmatterEntries(note.text);
  const title = scalar(fm, "title") || note.path.split("/").pop()!.replace(/\.md$/i, "");
  try {
    const id = await createNote(token, { title, content: splitFrontmatter(note.text).body.trim(), tags: tagsOf(note.text) });
    await call("atomd.vault.setFrontmatter", { path: note.path, set: { noteId: id } });
    await pushed(id, note.path, (await vault.read(note.path)).hash, true);
    toast.show(t("notice.created", { id: id.slice(0, 8) }));
  } catch (e) {
    toast.show(t("notice.createFailed", { error: failText(e) }));
  }
}

async function sendSelection(text: string | undefined) {
  const { token } = await settings.get<Options>();
  if (!token?.trim()) return toast.show(t("notice.noToken"));
  const content = (text ?? "").trim();
  if (!content) return toast.show(t("notice.noSelection"));
  try {
    await createNote(token, { title: content.split("\n")[0].slice(0, 50), content, tags: [] });
    toast.show(t("notice.selectionSent"));
  } catch (e) {
    toast.show(t("notice.createFailed", { error: failText(e) }));
  }
}

/** Drops the local edits' claim on the open note: the next sync writes
 * Dinox's version over it. */
async function takeDinox(path: string | null) {
  const note = await noteOf(path);
  const id = note && idOf(note.text);
  const rec = id ? await get<Synced>(`n/${id}`) : null;
  if (!note || !id || !rec) return toast.show(t("notice.notSynced"));
  if (!(await dialog.confirm(t("confirm.takeTitle"), { message: t("confirm.takeMessage"), confirmLabel: t("confirm.take"), danger: true }))) return;
  await set(`n/${id}`, { ...rec, h: note.hash, u: "" });
  // Pull again from just before the version that waits.
  const kept = await readKept();
  const waiting = rec.c ? new Date(new Date(rec.c).getTime() - 1000) : null;
  if (waiting && !Number.isNaN(waiting.getTime()) && kept.lastSync && waiting.toISOString() < kept.lastSync) {
    await set("state", { ...kept, lastSync: waiting.toISOString() });
  }
  await sync(false);
}

async function openToday() {
  const today = await call("atomd.vault.periodicFile", { period: "day", create: true });
  if (!today) return toast.show(t("notice.dailyOff"));
  await workspace.openFile(today.path);
}

commands.onInvoked((id, context) => {
  switch (id) {
    case "dinox-sync.sync": return void sync(false);
    case "dinox-sync.full": return void sync(true);
    case "dinox-sync.reset": return void resetTo(null);
    case "dinox-sync.push": return void pushNote(context.path);
    case "dinox-sync.create": return void createInDinox(context.path);
    case "dinox-sync.send": return void sendSelection(context.selection);
    case "dinox-sync.takeDinox": return void takeDinox(context.path);
    case "dinox-sync.today": return void openToday();
  }
});

// The status bar item: pressing it syncs.
statusBar.onPressed(() => void sync(false));
showStatus();

// ------------------------------------------------------------ automatic sync

const EVERY_MS = 30 * 60 * 1000;
let timer: ReturnType<typeof setInterval> | undefined;

async function schedule() {
  const { autoSync } = await settings.get<Options>();
  if (timer !== undefined) clearInterval(timer);
  timer = autoSync ? setInterval(() => void sync(false, true), EVERY_MS) : undefined;
}
void schedule();
settings.onChanged(() => void schedule());

// ------------------------------------------------------------ the settings page

const page = {
  kept: signal<Kept | null>(null),
  conflicts: signal(0),
  template: signal(""),
  templateError: signal<string | null>(null),
  templateSaved: signal(true),
  scope: signal<Scope>({ enabled: false, ids: [] }),
  boxes: signal<Box[] | null>(null),
  boxesError: signal<string | null>(null),
  reset: signal("1"),
};

async function loadPage() {
  page.kept.set(await readKept());
  page.template.set(await readTemplate());
  page.templateSaved.set(true);
  page.templateError.set(null);
  page.scope.set(await readScope());
  page.conflicts.set([...(await readRecords()).values()].filter((r) => r.c).length);
  if (page.scope().enabled) await loadBoxes();
}

async function loadBoxes() {
  const { token } = await settings.get<Options>();
  if (!token?.trim()) return page.boxesError.set(t("notice.noToken"));
  try {
    page.boxes.set(await fetchBoxes(token));
    page.boxesError.set(null);
  } catch (e) {
    page.boxesError.set(failText(e));
  }
}

async function saveScope(scope: Scope) {
  page.scope.set(scope);
  await set("scope", scope);
  if (scope.enabled && !page.boxes()) await loadBoxes();
}

async function saveTemplate() {
  const error = templateError(page.template());
  page.templateError.set(error);
  if (error) return;
  await set("template", page.template() === DEFAULT_TEMPLATE ? null : page.template());
  page.templateSaved.set(true);
}

/** Boxes in tree order, each with its depth. */
function boxTree(boxes: Box[]): [Box, number][] {
  const ids = new Set(boxes.map((b) => b.id));
  const kids = new Map<string | null, Box[]>();
  for (const b of boxes) {
    const parent = b.parentId && ids.has(b.parentId) ? b.parentId : null;
    kids.set(parent, [...(kids.get(parent) ?? []), b]);
  }
  const out: [Box, number][] = [];
  const walk = (parent: string | null, depth: number) => {
    for (const b of (kids.get(parent) ?? []).sort((x, y) => x.priority - y.priority || x.name.localeCompare(y.name))) {
      out.push([b, depth]);
      walk(b.id, depth + 1);
    }
  };
  walk(null, 0);
  return out;
}

const RESETS = [["1", 1], ["3", 3], ["7", 7], ["30", 30], ["all", null]] as const;

// The page is made once and its parts drawn again as the signals they
// read change: read `page.*` where it is used, never into a constant up
// front (a constant keeps what the page opened with, and a press would
// start from that old selection).
const scopeOn = () => page.scope().enabled;

/** Checks or unchecks a box, from the selection as it is now. */
function toggleBox(id: string, on: boolean) {
  const scope = page.scope();
  const ids = scope.ids.filter((x) => x !== id);
  void saveScope({ ...scope, ids: on ? [...ids, id] : ids });
}

settings.render(() => {
  return (
    <Column gap={14}>
      <Column gap={6}>
        <Text tone="muted" text={page.kept()?.lastRun ? t("page.lastRun", { time: localStamp(new Date(page.kept()!.lastRun!)), count: page.kept()!.total }) : t("page.never")} />
        {lastResult() && <Text size="sm" text={lastResult()} />}
        {page.conflicts() > 0 && <Alert type="warning" message={t("page.conflicts", { count: page.conflicts() })} />}
        <Row gap={8}>
          <Button label={t("command.sync")} variant="primary" icon="refresh" onPress={() => void sync(false).then(loadPage)} />
          <Button label={t("command.full")} onPress={() => void sync(true).then(loadPage)} />
        </Row>
      </Column>

      <Separator />
      <Column gap={8}>
        <Heading level="h4" text={t("page.scope")} />
        <Switch label={t("page.scopeOn")} checked={scopeOn()} onChange={(on: boolean) => void saveScope({ ...page.scope(), enabled: on })} />
        {scopeOn() && <Text size="sm" tone="faint" text={t("page.scopeHelp")} />}
        {scopeOn() && page.boxesError() && <Alert type="error" message={page.boxesError()} />}
        {scopeOn() && !page.boxes() && !page.boxesError() && <Text tone="muted" text={t("page.loadingBoxes")} />}
        {scopeOn() && page.boxes()?.length === 0 && <Text tone="muted" text={t("page.noBoxes")} />}
        {scopeOn() &&
          boxTree(page.boxes() ?? []).map(([box, depth]) => (
            <Row key={box.id} style={{ paddingLeft: depth * 18 }}>
              <Checkbox label={box.name} checked={page.scope().ids.includes(box.id)} onChange={(on: boolean) => toggleBox(box.id, on)} />
            </Row>
          ))}
      </Column>

      <Separator />
      <Column gap={8}>
        <Heading level="h4" text={t("page.template")} />
        <Text size="sm" tone="faint" text={t("page.templateHelp")} />
        <Textarea rows={16} value={page.template()} onChange={(v: string) => { page.template.set(v); page.templateSaved.set(false); }} />
        {page.templateError() && <Alert type="error" message={t("notice.badTemplate", { error: page.templateError() ?? "" })} />}
        <Row gap={8}>
          <Button label={t("page.saveTemplate")} variant="primary" disabled={page.templateSaved()} onPress={() => void saveTemplate()} />
          <Button label={t("page.defaultTemplate")} onPress={() => { page.template.set(DEFAULT_TEMPLATE); page.templateSaved.set(false); }} />
        </Row>
      </Column>

      <Separator />
      <Column gap={8}>
        <Heading level="h4" text={t("page.reset")} />
        <Text size="sm" tone="faint" text={t("page.resetHelp")} />
        <Row gap={8}>
          <Select value={page.reset()} options={RESETS.map(([value]) => ({ value, label: t(`page.reset.${value}`) }))} onChange={(v: unknown) => page.reset.set(String(v))} />
          <Button label={t("page.resetButton")} variant="danger" onPress={() => void resetTo(RESETS.find(([v]) => v === page.reset())?.[1] ?? null).then(loadPage)} />
        </Row>
      </Column>
    </Column>
  );
});

settings.onOpened(() => void loadPage());
