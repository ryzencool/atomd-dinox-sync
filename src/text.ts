// The pure parts of syncing: rendering a Dinox note with the user's
// template, naming and placing its file, front matter entries, tags,
// image links and the Dinox block of a daily note.
import type { Box, BoxRef, Note } from "./dinox";

export const DEFAULT_TEMPLATE = `---
title: {{title}}
noteId: {{noteId}}
type: {{type}}
tags:
{{#tags}}
    - {{.}}
{{/tags}}
zettelBoxes:
{{#zettelBoxes}}
    - {{.}}
{{/zettelBoxes}}
audioUrl: {{audioUrl}}
createTime: {{createTime}}
updateTime: {{updateTime}}
---
{{#audioUrl}}
![录音]({{audioUrl}})
{{/audioUrl}}

{{content}}
`;

/** The front matter keys a synced note is found by. */
export const ID_KEYS = ["noteId", "source_app_id"] as const;
/** A child card's link to the note it annotates. */
export const PARENT_KEY = "parent";

// ------------------------------------------------------------ times

const pad = (n: number) => String(n).padStart(2, "0");

/** A server time (`2025-01-02 03:04:05.678+00`, ISO, or a local
 * `YYYY-MM-DD HH:mm:ss`) as a Date. */
export function parseTime(value: string | null | undefined): Date | null {
  const s = (value ?? "").trim();
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(\.\d+)?\s*(Z|[+-]\d{2}(?::?\d{2})?)?$/.exec(s);
  if (m) {
    const [, y, mo, d, h, mi, sec = "00", frac = "", zone] = m;
    if (!zone) return new Date(+y, +mo - 1, +d, +h, +mi, +sec);
    const z = zone === "Z" ? "Z" : zone.length === 3 ? `${zone}:00` : zone.includes(":") ? zone : `${zone.slice(0, 3)}:${zone.slice(3)}`;
    const date = new Date(`${y}-${mo}-${d}T${h}:${mi}:${sec}${frac.slice(0, 4)}${z}`);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(s);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** `YYYY-MM-DD HH:mm:ss`, local time. */
export const localStamp = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

/** `YYYY-MM-DD`, local time. */
export const localDay = (d: Date) => localStamp(d).slice(0, 10);

// ------------------------------------------------------------ template

type Ctx = Record<string, unknown>;
type Token =
  | { kind: "text"; text: string }
  | { kind: "var"; name: string }
  | { kind: "section"; name: string; inverted: boolean; body: Token[] };

/** Mustache's variables, sections and inverted sections (no partials,
 * no HTML escaping: notes are Markdown). Throws on unbalanced sections. */
function parse(template: string): Token[] {
  const root: Token[] = [];
  const stack: { name: string; out: Token[] }[] = [{ name: "", out: root }];
  const re = /\{\{\{?\s*([#^/!]?)\s*([^}]*?)\s*\}?\}\}/g;
  let at = 0;
  for (let m: RegExpExecArray | null; (m = re.exec(template)); ) {
    let text = template.slice(at, m.index);
    at = m.index + m[0].length;
    const [sigil, name] = [m[1], m[2]];
    // A section tag alone on its line takes the line with it.
    if (sigil && sigil !== "!") {
      const lineStart = text.lastIndexOf("\n") + 1;
      const after = template.slice(at);
      if (/^[ \t]*$/.test(text.slice(lineStart)) && /^[ \t]*(\r?\n|$)/.test(after)) {
        text = text.slice(0, lineStart);
        at += /^[ \t]*(\r?\n)?/.exec(after)![0].length;
      }
    }
    const out = stack[stack.length - 1].out;
    if (text) out.push({ kind: "text", text });
    if (sigil === "!") continue;
    if (sigil === "#" || sigil === "^") {
      const section: Token = { kind: "section", name, inverted: sigil === "^", body: [] };
      out.push(section);
      stack.push({ name, out: section.body });
    } else if (sigil === "/") {
      const open = stack.pop();
      if (!open || open.name !== name || stack.length === 0) throw new Error(`Unopened section "${name}"`);
    } else out.push({ kind: "var", name });
  }
  if (stack.length > 1) throw new Error(`Unclosed section "${stack[stack.length - 1].name}"`);
  const rest = template.slice(at);
  if (rest) root.push({ kind: "text", text: rest });
  return root;
}

function lookup(stack: unknown[], name: string): unknown {
  if (name === ".") return stack[stack.length - 1];
  for (let i = stack.length - 1; i >= 0; i--) {
    const scope = stack[i];
    if (scope && typeof scope === "object" && name in (scope as Ctx)) return (scope as Ctx)[name];
  }
  return undefined;
}

const show = (v: unknown) => (v == null ? "" : Array.isArray(v) ? v.join(",") : typeof v === "object" ? JSON.stringify(v) : String(v));
const truthy = (v: unknown) => (Array.isArray(v) ? v.length > 0 : !!v);

function run(tokens: Token[], stack: unknown[]): string {
  let out = "";
  for (const tok of tokens) {
    if (tok.kind === "text") out += tok.text;
    else if (tok.kind === "var") out += show(lookup(stack, tok.name));
    else {
      const v = lookup(stack, tok.name);
      if (tok.inverted) {
        if (!truthy(v)) out += run(tok.body, stack);
      } else if (Array.isArray(v)) for (const item of v) out += run(tok.body, [...stack, item]);
      else if (truthy(v)) out += run(tok.body, typeof v === "object" ? [...stack, v] : stack);
    }
  }
  return out;
}

/** Why `template` can't be used, or null. */
export function templateError(template: string): string | null {
  try {
    parse(template);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

export function renderTemplate(template: string, ctx: Ctx): string {
  return run(parse(template), [ctx]);
}

/** A box's label: its full path, else its name. */
const boxLabel = (b: BoxRef) => (b.path || b.name || "").trim();

export function noteContext(note: Note): Ctx {
  const created = parseTime(note.createTime);
  const updated = parseTime(note.updateTime);
  return {
    title: note.title,
    noteId: note.noteId,
    type: note.type,
    tags: note.tags,
    zettelBoxes: note.zettelBoxes.map(boxLabel).filter(Boolean),
    parentNoteId: note.parentNoteId,
    audioUrl: note.audioUrl,
    createTime: created ? localStamp(created) : note.createTime,
    updateTime: updated ? localStamp(updated) : note.updateTime,
    content: note.content,
  };
}

// ------------------------------------------------------------ names and folders

export type FilenameFormat = "noteId" | "title" | "time" | "titleDate" | "template";

export type Layout = {
  dir: string;
  fileLayout: "nested" | "flat";
  filenameFormat: FilenameFormat;
  filenameTemplate: string;
  typeFolders: boolean;
  noteFolder: string;
  materialFolder: string;
  boxFolders: boolean;
};

/** A file name: no characters a file system or a link refuses. */
export function safeFilename(name: string): string {
  let s = (name || "").replace(/[\\/:*?"<>|#^[\]\u0000-\u001f]/g, "-").replace(/[\s-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);
  if (s === "." || s === "..") s = "";
  return s || "Untitled";
}

/** One folder name: safe on Windows, macOS, Linux and phones; null when nothing is left. */
export function safeSegment(value: string): string | null {
  let s = (value || "").trim().replace(/[\\/]/g, "-").replace(/[\u0000-\u001f<>:"|?*]/g, "-")
    .replace(/\s+/g, " ").replace(/-+/g, "-").replace(/^[ .-]+|[ .-]+$/g, "").slice(0, 80).replace(/[. ]+$/g, "");
  if (!s || s === "." || s === "..") return null;
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(s)) s += "-box";
  return s;
}

/** A relative folder path the user typed, cleaned; null when unusable. */
export function cleanFolder(value: string): string | null {
  const parts = (value || "").replace(/\\/g, "/").split("/").map((p) => p.trim()).filter(Boolean);
  if (!parts.length || parts.some((p) => p === "." || p === "..")) return null;
  return parts.join("/");
}

const idName = (note: Note) => note.noteId.replace(/-/g, "_");

export function baseFilename(note: Note, layout: Pick<Layout, "filenameFormat" | "filenameTemplate">): string {
  const title = note.title.trim();
  const created = parseTime(note.createTime);
  switch (layout.filenameFormat) {
    case "title":
      return title ? safeFilename(title) : idName(note);
    case "time":
      return created ? safeFilename(localStamp(created)) : idName(note);
    case "titleDate":
      if (!created) return title ? safeFilename(title) : idName(note);
      return safeFilename(`${title ? safeFilename(title) : idName(note)} (${localDay(created)})`);
    case "template": {
      if (!created) return idName(note);
      const stamp = localStamp(created);
      const out = (layout.filenameTemplate || "{{title}} ({{createDate}})")
        .replace(/\{\{\s*title\s*\}\}/g, title || idName(note))
        .replace(/\{\{\s*createDate\s*\}\}/g, stamp.slice(0, 10))
        .replace(/\{\{\s*createTime\s*\}\}/g, stamp.slice(11).replace(/:/g, ""))
        .replace(/\{\{\s*noteId\s*\}\}/g, note.noteId);
      return safeFilename(out.trim() || note.noteId);
    }
    default:
      return idName(note);
  }
}

/** A material (a web clip) or a note. */
export const isMaterial = (note: Note) => note.type.trim().toLowerCase() === "crawl";

/** The box a note's folder is named after: the first one in the sync
 * scope when there is one, else its first. */
export function folderBox(note: Note, inScope: Set<string> | null): BoxRef | null {
  const boxes = note.zettelBoxes.filter((b) => boxLabel(b));
  return (inScope && boxes.find((b) => b.id && inScope.has(b.id))) || boxes[0] || null;
}

/** The folder a note goes in: the sync folder, its type's, its box's
 * (each level a folder) and its day's, each as the layout asks. */
export function noteFolder(note: Note, layout: Layout, inScope: Set<string> | null): string {
  const parts = [cleanFolder(layout.dir) ?? "Dinox Sync"];
  if (layout.typeFolders) {
    const sub = isMaterial(note) ? cleanFolder(layout.materialFolder) ?? "material" : cleanFolder(layout.noteFolder) ?? "note";
    parts.push(sub);
  }
  const box = layout.boxFolders ? folderBox(note, inScope) : null;
  if (box) {
    // Only a box's structured path makes levels: a name may hold "/".
    const segments = box.path ? box.path.split("/") : [box.name ?? ""];
    parts.push(...segments.map(safeSegment).filter((s): s is string => !!s));
  }
  const created = parseTime(note.createTime);
  if (layout.fileLayout === "nested" && created) parts.push(localDay(created));
  return parts.join("/");
}

/** `path` with ` (suffix)` before its `.md`. */
export function withSuffix(path: string, suffix: string): string {
  return path.replace(/(\.md)?$/i, (ext) => `${suffix}${ext}`);
}

/** The ids of `selected` boxes and of every box below them. */
export function scopeIds(selected: string[], boxes: Box[]): Set<string> {
  const children = new Map<string, string[]>();
  for (const b of boxes) if (b.parentId) children.set(b.parentId, [...(children.get(b.parentId) ?? []), b.id]);
  const out = new Set<string>();
  const todo = [...selected];
  while (todo.length) {
    const id = todo.pop()!;
    if (out.has(id)) continue;
    out.add(id);
    todo.push(...(children.get(id) ?? []));
  }
  return out;
}

/** What decides which notes sync and where they land: when it changes,
 * the next sync is a full one (a template change only changes content). */
export function layoutSignature(layout: Layout, scope: string[] | null, boxes: Box[] | null): string {
  return JSON.stringify({
    format: FORMAT,
    layout,
    scope: scope ? [...scope].sort() : null,
    boxes: boxes?.map((b) => [b.id, b.parentId, b.name, b.path]).sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  });
}

// ------------------------------------------------------------ front matter

/** The front matter's lines (without the fences) and where the body starts. */
export function splitFrontmatter(text: string): { lines: string[] | null; body: string } {
  const lines = text.split(/\r?\n/);
  if (lines[0]?.trim() !== "---") return { lines: null, body: text };
  const end = lines.findIndex((l, i) => i > 0 && (l.trim() === "---" || l.trim() === "..."));
  if (end < 0) return { lines: null, body: text };
  return { lines: lines.slice(1, end), body: lines.slice(end + 1).join("\n") };
}

/** Each top-level key of the front matter with its entry's lines (the
 * key's line and the indented or list lines under it). */
export function frontmatterEntries(text: string): Map<string, string[]> {
  const { lines } = splitFrontmatter(text);
  const out = new Map<string, string[]>();
  let current: string[] | null = null;
  for (const line of lines ?? []) {
    const key = /^([^\s#:-][^:]*?|"[^"]+"|'[^']+'):(\s|$)/.exec(line);
    if (key) {
      current = [line];
      out.set(key[1].replace(/^["']|["']$/g, ""), current);
    } else if (current) current.push(line);
  }
  return out;
}

/** A scalar entry's value, quotes taken off; null when absent or empty. */
export function scalar(entries: Map<string, string[]>, key: string): string | null {
  const line = entries.get(key)?.[0];
  if (!line) return null;
  const v = line.slice(line.indexOf(":") + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
  return v || null;
}

/** A list entry's items (`[a, b]`, or `- a` lines). */
export function list(entries: Map<string, string[]>, key: string): string[] {
  const lines = entries.get(key);
  if (!lines) return [];
  const first = lines[0].slice(lines[0].indexOf(":") + 1).trim();
  const unquote = (s: string) => s.trim().replace(/^(["'])(.*)\1$/, "$2").trim();
  if (first.startsWith("[")) return first.replace(/^\[|\]$/g, "").split(",").map(unquote).filter(Boolean);
  if (first) return first.split(/[,\s]+/).map(unquote).filter(Boolean);
  return lines.slice(1).filter((l) => /^\s*-\s+/.test(l)).map((l) => unquote(l.replace(/^\s*-\s+/, ""))).filter(Boolean);
}

/** `text` with these entries put in its front matter (replacing an entry
 * of the same key; `null` removes one), the rest as it was. */
export function withEntries(text: string, entries: Map<string, string[] | null>): string {
  if (!entries.size) return text;
  const { lines, body } = splitFrontmatter(text);
  const kept = frontmatterEntries(text);
  for (const [key, lines] of entries) {
    if (lines) kept.set(key, lines);
    else kept.delete(key);
  }
  const front = [...kept.values()].flat();
  if (!lines && !front.length) return text;
  return `---\n${front.join("\n")}\n---\n${lines ? body : text}`;
}

/** A front matter entry `key: "value"`. */
export const quotedEntry = (key: string, value: string) => [`${key}: ${JSON.stringify(value)}`];

// ------------------------------------------------------------ tags (push)

/** A note's tags as Dinox takes them: its front matter's and its body's `#tags`. */
export function tagsOf(markdown: string): string[] {
  const { body } = splitFrontmatter(markdown);
  const fromFront = list(frontmatterEntries(markdown), "tags");
  const withoutCode = body.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, " ").replace(/`[^`\n]*`/g, " ");
  const inBody = [...withoutCode.matchAll(/(?:^|\s)#([^\s#[\]]+)/g)].map((m) => m[1]);
  const out = new Set<string>();
  for (const raw of [...fromFront, ...inBody]) {
    const tag = raw.trim().replace(/^#/, "").replace(/[),.;:!?，。；：！？]+$/g, "").trim();
    if (tag.length > 1 && !/^\d+$/.test(tag)) out.add(tag);
  }
  return [...out];
}

// ------------------------------------------------------------ images

/** Applies `fn` to the parts of `markdown` outside code (fences and spans). */
function outsideCode(markdown: string, fn: (text: string) => string): string {
  return markdown.split(/(^[ \t]*(?:```|~~~)[\s\S]*?^[ \t]*(?:```|~~~)[^\n]*$)/m)
    .map((part, i) => (i % 2 ? part : part.split(/(`+[^`]*?`+)/).map((p, j) => (j % 2 ? p : fn(p))).join("")))
    .join("");
}

/** A URL without its query (its fragment kept), entities read first. */
function stripQuery(url: string): string {
  const decoded = url.replace(/&amp;/g, "&").replace(/&#(\d+);/g, (_, c) => String.fromCharCode(+c)).replace(/&#x([0-9a-f]+);/gi, (_, c) => String.fromCharCode(parseInt(c, 16)));
  const q = decoded.indexOf("?");
  if (q < 0) return url;
  const hash = decoded.indexOf("#", q);
  return decoded.slice(0, q) + (hash > 0 ? decoded.slice(hash) : "");
}

/** How notes are written: raised when the same Dinox note would be
 * written differently, so the next sync writes every note again. */
export const FORMAT = 2;

const entities = (s: string) =>
  s.replace(/&#(\d+);/g, (_, c) => String.fromCharCode(+c)).replace(/&#x([0-9a-f]+);/gi, (_, c) => String.fromCharCode(parseInt(c, 16)))
    .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** An HTML tag's attribute `name` (not `data-name`), entities read. */
function attribute(tag: string, name: string): string | null {
  const m = new RegExp(`(?<![\\w-])${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return m ? entities(m[1] ?? m[2] ?? m[3] ?? "") : null;
}

/** `<img src alt>` as a Markdown image: an HTML tag shows as code in a
 * note, not as a picture. A tag without a `src` stays. */
function imageTags(text: string): string {
  return text.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = attribute(tag, "src")?.trim();
    if (!src) return tag;
    const alt = (attribute(tag, "alt") ?? "").replace(/[\[\]\r\n]+/g, " ").trim();
    return `![${alt}](${/[\s()<>]/.test(src) ? `<${src.replace(/[<>]/g, encodeURIComponent)}>` : src})`;
  });
}

/** Images as a note shows them: HTML `<img>` tags as Markdown images,
 * URLs without their queries (signatures that expire, sizes). */
export function cleanImages(markdown: string): string {
  return outsideCode(markdown, (text) =>
    imageTags(text).replace(/(!\[[^\]]*\]\(\s*<?)([^\s)>]+)/g, (_, pre, url) => pre + stripQuery(url)),
  );
}

/** Remote images in the Markdown: `![](url)` and `<img src="url">`. */
export function remoteImages(markdown: string): string[] {
  const urls = new Set<string>();
  outsideCode(markdown, (text) => {
    for (const m of text.matchAll(/!\[[^\]]*\]\(\s*<?(https?:\/\/[^\s)>]+)/g)) urls.add(m[1]);
    for (const m of text.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']?(https?:\/\/[^"'\s>]+)/gi)) urls.add(m[1]);
    return text;
  });
  return [...urls];
}

/** A file name for a downloaded URL: its last segment, query aside. */
export function fileNameOf(url: string, fallbackExt: string): string {
  const last = url.split(/[?#]/)[0].split("/").pop() ?? "";
  let name = last;
  try {
    name = decodeURIComponent(last);
  } catch {}
  name = safeFilename(name).slice(0, 80);
  if (name === "Untitled") name = "file";
  return /\.[a-z0-9]{2,5}$/i.test(name) ? name : `${name}.${fallbackExt}`;
}

// ------------------------------------------------------------ daily notes

export type DailyOptions = {
  heading: string;
  insertTo: "top" | "bottom";
  linkStyle: "wikilink" | "embed";
  preview: boolean;
};

export type DailyEntry = { target: string; title?: string; preview?: string };

const START = "<!-- Dinox -->";
const END = "<!-- /Dinox -->";

/** The first line of a note's body worth showing, at most 120 characters. */
export function previewOf(markdown: string): string | undefined {
  for (const raw of splitFrontmatter(markdown).body.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith(">")) continue;
    const clean = line.replace(/^#+\s*/, "").replace(/[`*_]/g, "").replace(/\s+/g, " ");
    if (clean) return clean.length > 120 ? `${clean.slice(0, 117)}...` : clean;
  }
  return undefined;
}

const nameOfTarget = (target: string) => target.split("/").pop() || target;

function parseEntries(lines: string[]): DailyEntry[] {
  const out: DailyEntry[] = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /!?\[\[([^\]|#^]+)(?:\|([^\]]+))?\]\]/.exec(lines[i]);
    if (!m) continue;
    let preview: string | undefined;
    if (lines[i + 1]?.trim().startsWith(">")) preview = lines[++i].trim().replace(/^>\s?/, "");
    out.push({ target: m[1].trim(), title: m[2]?.trim(), preview });
  }
  return out;
}

function entryLines(e: DailyEntry, style: DailyOptions["linkStyle"]): string[] {
  if (style === "embed") return [`![[${e.target}]]`];
  const link = e.title && e.title !== nameOfTarget(e.target) ? `[[${e.target}|${e.title}]]` : `[[${e.target}]]`;
  return e.preview ? [`- ${link}`, `  > ${e.preview}`] : [`- ${link}`];
}

/** The daily note `text` with `added` in its Dinox block and `removed`
 * (link targets) out of it; null when nothing changes. */
export function updateDaily(text: string, added: DailyEntry[], removed: string[], opts: DailyOptions): string | null {
  const nl = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const heading = opts.heading.trim();
  let start = lines.findIndex((l) => l.trim() === START);
  let end = start < 0 ? -1 : lines.findIndex((l, i) => i > start && (l.trim() === END || l.trim() === START));
  if (start < 0 || end < 0) {
    if (!added.length) return null;
    while (lines.length && lines[lines.length - 1].trim() === "") lines.pop();
    if (lines.length) lines.push("");
    if (heading) lines.push(heading);
    lines.push(START, END, "");
    start = lines.length - 3;
    end = start + 1;
  } else if (heading && lines[start - 1]?.trim() !== heading) {
    lines.splice(start, 0, heading);
    start++;
    end++;
  }
  const gone = new Set(removed);
  const entries = parseEntries(lines.slice(start + 1, end)).filter((e) => !gone.has(e.target));
  for (const add of added) {
    const entry = { ...add, preview: opts.preview ? add.preview : undefined };
    const at = entries.findIndex((e) => e.target === add.target);
    if (at >= 0) entries[at] = { ...entries[at], title: entry.title ?? entries[at].title, preview: entry.preview ?? entries[at].preview };
    else if (opts.insertTo === "top") entries.unshift(entry);
    else entries.push(entry);
  }
  lines.splice(start + 1, end - start - 1, ...entries.flatMap((e) => entryLines(e, opts.linkStyle)));
  lines[start + 1 + entries.flatMap((e) => entryLines(e, opts.linkStyle)).length] = END;
  let out = lines.join(nl);
  if (!out.endsWith(nl)) out += nl;
  return out === text ? null : out;
}
