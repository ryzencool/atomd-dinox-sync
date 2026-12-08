// Dinox's OpenAPI note sync (the endpoint Dinox's own Obsidian plugin
// uses) and the pure parts of turning a Dinox note into a vault note.

export const API_HOST = "aisdk.chatgo.pro";
export const SYNC_URL = `https://${API_HOST}/api/openapi/notes/sync`;
/** Notes per page: the server's maximum is 500; smaller pages keep the JS heap small. */
export const PAGE_SIZE = 100;

export type DinoxBox = { id: string; name: string; path?: string };

export type DinoxNote = {
  noteId: string;
  title: string;
  contentMd: string;
  type?: string;
  tags?: string[];
  zettelBoxes?: DinoxBox[];
  parentNoteId?: string | null;
  audioUrl?: string;
  isAudio?: boolean;
  isDel?: boolean;
  outOfScope?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type SyncPage = {
  notes: DinoxNote[];
  nextCursor: string | null;
  hasMore: boolean;
  serverTime: string;
};

export type SyncRequest = {
  since: string | null;
  cursor: string | null;
  limit: number;
  includeDeleted: boolean;
  boxIds: null;
  scopeTombstones: boolean;
};

export class DinoxError extends Error {
  constructor(message: string, readonly auth = false) {
    super(message);
  }
}

/** One page of notes, newest change first. */
export async function fetchPage(token: string, body: SyncRequest): Promise<SyncPage> {
  const auth = token.trim().replace(/^Bearer\s+/i, "");
  const res = await fetch(SYNC_URL, {
    method: "POST",
    headers: { Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 401 || res.status === 403) throw new DinoxError(`HTTP ${res.status}`, true);
  if (!res.ok) throw new DinoxError(`HTTP ${res.status}`);
  const json = (await res.json()) as { code?: string; msg?: string; data?: SyncPage };
  if (json.code !== "000000" || !json.data) {
    const msg = json.msg || json.code || "unknown error";
    throw new DinoxError(msg, /token|auth|登录|授权|unauthor/i.test(msg));
  }
  return json.data;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Dinox sends raw database timestamps (`2025-01-02 03:04:05.678+00`,
 * ISO, or local `YYYY-MM-DD HH:mm:ss`); this answers local
 * `YYYY-MM-DDTHH:mm:ss`, which atomd's index compares as a time. */
export function normalizeTime(value: string | undefined | null): string | null {
  if (!value) return null;
  let s = value.trim();
  if (!s) return null;
  // `2025-01-02 03:04:05.678+00` → ISO that Date understands.
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)(\.\d+)?\s*(Z|[+-]\d{2}(?::?\d{2})?)?$/.exec(s);
  if (m) {
    const [, date, time, frac = "", zone] = m;
    if (!zone) return `${date}T${time.length === 5 ? `${time}:00` : time}`;
    const z = zone === "Z" ? "Z" : zone.length === 3 ? `${zone}:00` : zone.includes(":") ? zone : `${zone.slice(0, 3)}:${zone.slice(3)}`;
    s = `${date}T${time}${frac.slice(0, 4)}${z}`;
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** One path segment, safe on macOS, Windows, Linux and phones. */
export function safeName(name: string, max = 80): string {
  let s = (name || "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/:*?"<>|#^[\]]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[.\s-]+|[.\s]+$/g, "");
  if (s.length > max) s = s.slice(0, max).trim();
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(s)) s = `_${s}`;
  return s;
}

/** A note without a title is named from its first line. */
export function titleOf(note: DinoxNote): string {
  const title = (note.title || "").trim();
  if (title) return title;
  const line = (note.contentMd || "")
    .split("\n")
    .map((l) => l.replace(/^[#>\-*+\s]+|!?\[[^\]]*\]\([^)]*\)/g, "").trim())
    .find((l) => l.length > 0);
  return line ? line.slice(0, 40) : "";
}

export type Layout = { folder: string; boxFolders: boolean };

/** Where a new note goes: `<folder>/<box path>/<title>.md`, without the
 * `.md` and without a number for a taken name (the caller adds them). */
export function notePathBase(note: DinoxNote, layout: Layout): string {
  const parts = layout.folder.split("/").map((p) => safeName(p)).filter(Boolean);
  const box = note.zettelBoxes?.[0];
  if (layout.boxFolders && box) {
    for (const seg of (box.path || box.name || "").split("/")) {
      const s = safeName(seg, 60);
      if (s) parts.push(s);
    }
  }
  const created = normalizeTime(note.createdAt)?.slice(0, 10) ?? "";
  parts.push(safeName(titleOf(note)) || `Dinox ${created || note.noteId.slice(0, 8)}`.trim());
  return parts.join("/");
}

const yamlString = (s: string) => JSON.stringify(s);

function yamlList(key: string, items: string[]): string[] {
  if (items.length === 0) return [];
  return [`${key}:`, ...items.map((i) => `  - ${yamlString(i)}`)];
}

/** Tags as atomd reads them: no `#`, no spaces. */
export function cleanTag(tag: string): string {
  return tag.trim().replace(/^#+/, "").replace(/\s+/g, "-");
}

export type Rendered = { frontmatter: string; body: string };

/** The note's Markdown. `parent` is the vault path of the parent card's
 * note (without `.md`), when it is known. `audio` is the Markdown that
 * shows the recording, or null to link `audioUrl`. */
export function renderNote(
  note: DinoxNote,
  opts: { parent?: string | null; audio?: string | null } = {},
): Rendered {
  const tags = [...new Set((note.tags ?? []).map(cleanTag).filter(Boolean))];
  const boxes = (note.zettelBoxes ?? []).map((b) => b.path || b.name).filter(Boolean);
  const created = normalizeTime(note.createdAt);
  const updated = normalizeTime(note.updatedAt);
  const lines = [
    "---",
    `title: ${yamlString(titleOf(note))}`,
    `dinox_id: ${yamlString(note.noteId)}`,
    ...(note.type && note.type !== "note" ? [`dinox_type: ${yamlString(note.type)}`] : []),
    ...yamlList("tags", tags),
    ...yamlList("dinox_boxes", boxes),
    ...(created ? [`created: ${created}`] : []),
    ...(updated ? [`updated: ${updated}`] : []),
    ...(note.parentNoteId ? [`dinox_parent: ${yamlString(note.parentNoteId)}`] : []),
    ...(opts.parent ? [`parent: ${yamlString(`[[${opts.parent}]]`)}`] : []),
    ...(note.audioUrl ? [`dinox_audio: ${yamlString(note.audioUrl)}`] : []),
    "---",
    "",
  ];
  let body = (note.contentMd || "").replace(/\r\n?/g, "\n").trim();
  if (note.audioUrl) {
    const audio = opts.audio ?? `[🎙](${note.audioUrl})`;
    body = body ? `${audio}\n\n${body}` : audio;
  }
  return { frontmatter: lines.join("\n"), body: body + "\n" };
}

/** Remote images in the Markdown: `![alt](url)` and `<img src="url">`. */
export function remoteImages(markdown: string): string[] {
  const urls = new Set<string>();
  for (const m of markdown.matchAll(/!\[[^\]]*\]\(\s*<?(https?:\/\/[^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/g)) urls.add(m[1]);
  for (const m of markdown.matchAll(/<img\b[^>]*\bsrc\s*=\s*["'](https?:\/\/[^"']+)["']/gi)) urls.add(m[1]);
  return [...urls];
}

/** A file name for a downloaded URL: its last segment, query aside. */
export function fileNameOf(url: string, fallbackExt: string): string {
  let last = "";
  try {
    last = decodeURIComponent(url.split(/[?#]/)[0].split("/").pop() ?? "");
  } catch {
    last = url.split(/[?#]/)[0].split("/").pop() ?? "";
  }
  last = safeName(last, 100);
  if (!last) last = "file";
  if (!/\.[a-z0-9]{2,5}$/i.test(last)) last += `.${fallbackExt}`;
  return last;
}

/** The front matter keys a note was imported with, for finding it again. */
export const ID_KEYS = ["dinox_id", "noteId"] as const;
