// Dinox's OpenAPI: the incremental note sync, the card boxes, and
// creating and updating notes (the same endpoints Dinox's Obsidian plugin uses).

export const API_HOST = "aisdk.chatgo.pro";
const BASE = `https://${API_HOST}/api/openapi`;
/** Notes per page: small pages keep the engine's heap small on phones. */
export const PAGE_SIZE = 50;
const TIMEOUT_MS = 60_000;

export type BoxRef = { id?: string; name?: string; path?: string };

export type Note = {
  noteId: string;
  title: string;
  content: string;
  type: string;
  tags: string[];
  zettelBoxes: BoxRef[];
  parentNoteId: string;
  audioUrl: string;
  isDel: boolean;
  /** A tombstone of a note that still exists, outside the sync scope. */
  outOfScope: boolean;
  /** As the server sends them: ISO, or `2025-01-02 03:04:05.678+00`. */
  createTime: string;
  updateTime: string;
};

export type SyncPage = { notes: Note[]; nextCursor: string | null; hasMore: boolean };

export type SyncRequest = {
  since: string | null;
  cursor: string | null;
  includeDeleted: boolean;
  /** null: every note; else only these boxes and their sub-boxes. */
  boxIds: string[] | null;
};

export type Box = { id: string; name: string; parentId: string | null; path: string | null; priority: number };

export class DinoxError extends Error {
  constructor(message: string, readonly auth = false) {
    super(message);
  }
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

async function request(token: string, path: string, body?: unknown): Promise<unknown> {
  const auth = token.trim().replace(/^Bearer\s+/i, "");
  if (!auth) throw new DinoxError("no token", true);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new DinoxError(`timed out after ${TIMEOUT_MS / 1000}s`)), TIMEOUT_MS);
  });
  const res = await Promise.race([
    fetch(`${BASE}/${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { Authorization: auth, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }),
    timeout,
  ]).finally(() => clearTimeout(timer));
  if (res.status === 401 || res.status === 403) throw new DinoxError(`HTTP ${res.status}`, true);
  if (!res.ok) throw new DinoxError(`HTTP ${res.status}`);
  const json = (await res.json()) as { code?: unknown; msg?: unknown; data?: unknown };
  if (!isObject(json) || json.code !== "000000") {
    const msg = str(json?.msg) || str(json?.code) || "unknown error";
    throw new DinoxError(msg, /token|auth|登录|授权|unauthor/i.test(msg));
  }
  return json.data;
}

function boxRefs(v: unknown): BoxRef[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((b): BoxRef[] =>
    typeof b === "string" ? [{ name: b }] : isObject(b) ? [{ id: str(b.id) || undefined, name: str(b.name) || undefined, path: str(b.path) || undefined }] : [],
  );
}

export function mapNote(raw: unknown): Note | null {
  if (!isObject(raw) || !str(raw.noteId)) return null;
  return {
    noteId: str(raw.noteId),
    title: str(raw.title),
    content: str(raw.contentMd),
    type: str(raw.type),
    tags: Array.isArray(raw.tags) ? raw.tags.map((t) => String(t ?? "")).filter(Boolean) : [],
    zettelBoxes: boxRefs(raw.zettelBoxes),
    parentNoteId: str(raw.parentNoteId),
    audioUrl: str(raw.audioUrl),
    isDel: raw.isDel === true,
    outOfScope: raw.outOfScope === true,
    createTime: str(raw.createdAt),
    updateTime: str(raw.updatedAt),
  };
}

/** One page of changed notes, newest change first. */
export async function fetchPage(token: string, req: SyncRequest): Promise<SyncPage> {
  const data = await request(token, "notes/sync", { ...req, limit: PAGE_SIZE, scopeTombstones: true });
  if (!isObject(data) || !Array.isArray(data.notes)) throw new DinoxError("invalid sync response");
  return {
    notes: data.notes.map(mapNote).filter((n): n is Note => n !== null),
    nextCursor: str(data.nextCursor) || null,
    hasMore: data.hasMore === true,
  };
}

export async function fetchBoxes(token: string): Promise<Box[]> {
  const data = await request(token, "zettelboxes");
  if (!Array.isArray(data)) return [];
  return data.flatMap((b): Box[] =>
    isObject(b) && str(b.id)
      ? [{
          id: str(b.id),
          name: str(b.name) || str(b.id),
          parentId: str(b.parentId) || null,
          path: str(b.path) || null,
          priority: typeof b.priority === "number" ? b.priority : 0,
        }]
      : [],
  );
}

export async function createNote(token: string, note: { title: string; content: string; tags: string[] }): Promise<string> {
  const data = await request(token, "createNote", note);
  const id = isObject(data) ? str(data.noteId).trim() : "";
  if (!id) throw new DinoxError("createNote returned no noteId");
  return id;
}

export async function updateNote(token: string, note: { noteId: string; title: string; contentMd: string; tags: string[] }): Promise<void> {
  await request(token, "updateNote", note);
}
