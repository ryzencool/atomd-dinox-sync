// atomd/ui: draw atomd's surfaces with JSX. A surface (a view, a code
// block, a margin card, a link preview, a popover, a modal, a settings
// page) is a function returning elements of atomd's catalog
// (`atomd/elements.ts`); atomd draws them in its theme. Each draw becomes a
// UI spec (docs/ui-specs.md) sent to atomd, again whenever a signal the
// function read changes. Events come back to the closures you wrote
// (`onPress={() => …}`); a binding (`form.bind("query")`) keeps a value in
// atomd, so typing costs no round trip.
//
// `atomd plugin sync` rewrites this file: keep your code elsewhere.

import { batch, cleanup, computed, effect, signal, untracked } from "nsh";
import { host, whenBound } from "./host";
import type { IconName, MarginCard, TableRow, UiAction, UiEvents, UiExpr, UiProps, UiSlots, UiSpec } from "./api";

const NODE = Symbol.for("atomd/ui:node");

/** A key telling items of a list apart: text, a number, or a list of them. */
export type Key = string | number | readonly (string | number | null | undefined)[];

/** What a JSX expression gives in a surface. */
export type Node = {
  readonly [NODE]: true;
  readonly type: string;
  /** The props as written (getters stay getters: read again at each draw). */
  readonly props: Record<string, unknown>;
  readonly kids: Kid[];
  readonly slots: Record<string, Kid[]>;
  /** The prop its text children fill (`<Text>Hi</Text>`). */
  readonly text?: string;
  /** For `Each`: the state path drawn per item, or the items themselves
   * (kept in the state under the element's id as it is drawn). */
  readonly repeat?: string | readonly unknown[];
};
type Kid = Node | string | (() => unknown);
/** What a surface's children may be. */
export type Child = Node | string | number | boolean | null | undefined | readonly Child[] | (() => Child);

/** An event a closure hears: what `atomd.view.action` said. In an `Each`,
 * `item` and `index` are the item's. */
export type UiEvent = {
  view: string; id: string; action: string; value: unknown;
  leaf?: string; key?: string; card?: string; path?: string;
  params?: Record<string, unknown>; state?: Record<string, unknown>;
  item?: unknown; index?: number;
};
type Closure<V> = (value: V, event: UiEvent) => unknown;
/** What an event does: a closure (runs here, one round trip), an action
 * atomd runs (`act.open(…)`, no round trip), or a list of them. */
export type Handler<V = unknown> = Closure<V> | UiAction | readonly (Closure<V> | UiAction)[];

type Events<T> = T extends keyof UiEvents
  ? { [E in keyof UiEvents[T] as `on${Capitalize<E & string>}`]?: Handler<UiEvents[T][E]> }
  : {};
type Options = { children?: boolean; text?: string; slots?: readonly string[] };
type Text<T extends keyof UiProps, O extends Options> = O["text"] extends string
  ? Omit<UiProps[T], O["text"]> & Partial<Pick<UiProps[T], O["text"] & keyof UiProps[T]>> & { children?: Child }
  : O["children"] extends true ? UiProps[T] & { children?: Child } : UiProps[T];
type Slots<T> = T extends keyof UiSlots ? { [S in UiSlots[T] & string]?: Child } : {};
/** The props of element `T` in JSX: the catalog's, `on<Event>` handlers,
 * `key`, an `id` of your own, and `visible` (a condition atomd checks). */
export type ElementProps<T extends keyof UiProps, O extends Options = {}> = Text<T, O> & Events<T> & Slots<T> & {
  key?: Key; id?: string; visible?: unknown;
  /** How it moves, played by atomd with no round trip: `animate({ x: … })`. */
  animate?: Motion | UiExpr;
};

const HANDLER = /^on[A-Z]/;
const SKIP = new Set(["children", "key", "id", "visible"]);

/** Makes the JSX component of catalog type `type` (atomd/elements.ts). */
export function element<T extends keyof UiProps, const O extends Options>(type: T, options: O) {
  return (props: ElementProps<T, O>): Node => make(type, props as Record<string, unknown>, options);
}

function make(type: string, props: Record<string, unknown>, options: Options, repeat?: string | readonly unknown[]): Node {
  // Read once, untracked: a child component runs once per place it is
  // drawn; a dynamic part (`{rows().map(…)}`) is kept as a memo.
  return untracked(() => {
    const slots: Record<string, Kid[]> = {};
    for (const slot of options.slots ?? []) if (props[slot] !== undefined) slots[slot] = kids(props[slot]);
    return { [NODE]: true as const, type, props, kids: kids(props.children), slots, text: options.text, repeat };
  });
}

function kids(value: unknown, out: Kid[] = []): Kid[] {
  if (value == null || typeof value === "boolean") return out;
  if (Array.isArray(value)) {
    for (const v of value) kids(v, out);
  } else if (typeof value === "function") {
    const memo = computed(() => (value as () => unknown)());
    out.push(memo);
  } else if (typeof value === "string" || typeof value === "number") {
    out.push(String(value));
  } else if (isNode(value)) {
    out.push(value);
  } else {
    throw new TypeError(notElement(value));
  }
  return out;
}

function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && (value as Node)[NODE] === true;
}

function notElement(value: unknown) {
  return `atomd/ui: ${describe(value)} isn't an element atomd draws. A view, block or card takes atomd's elements (from "atomd"); NSH views (View, Text from "nsh") go in a panel (kind "app").`;
}

function describe(value: unknown) {
  try { return JSON.stringify(value)?.slice(0, 80) ?? String(value); } catch { return String(value); }
}

// ---------------------------------------------------------------- state

/** Values a surface keeps in atomd: controls bound to them change them
 * there, with no round trip. Read them in a closure with `get`. */
export type State<T extends Record<string, unknown>> = {
  /** A control's value bound to `field` (`value={form.bind("query")}`). */
  bind<K extends keyof T & string>(field: K): { $bindState: string };
  /** `field` as atomd shows it, for a prop (`text={form.show("name")}`). */
  show<K extends keyof T & string>(field: K): { $state: string };
  /** `field`'s value here: what the user left it at, as the last event said. */
  get<K extends keyof T & string>(field: K): T[K];
  /** Sets `field` (draws again; atomd shows the new value). */
  set<K extends keyof T & string>(field: K, value: T[K]): void;
  /** The list in `field`, for `Each`. */
  list<K extends keyof T & string>(field: K): ListOf<T[K]>;
  /** A condition that holds while `field` equals `value` (`visible`). */
  is<K extends keyof T & string>(field: K, value: T[K]): { $state: string; eq: unknown };
};
/** A list kept in a surface's state, drawn with `Each`. */
export type ListOf<T> = { readonly path: string; readonly __item?: T extends readonly (infer I)[] ? I : unknown };

/** Fields of an item of an `Each`, for props. */
export type Item<I> = {
  /** `field` of the item (`""`: the item itself). */
  show(field?: (keyof I & string) | ""): { $item: string };
  /** A control bound to the item's `field`. */
  bind(field: keyof I & string): { $bindItem: string };
};

/** Makes the state of the surface being drawn, starting at `initial`. */
export function state<T extends Record<string, unknown>>(initial: T): State<T> {
  const surface = current("state()");
  for (const [k, v] of Object.entries(initial)) {
    if (k in surface.state) throw new Error(`atomd/ui: state field "${k}" is made twice in one surface`);
    surface.state[k] = v;
  }
  const at = (field: string) => "/" + field.replace(/~/g, "~0").replace(/\//g, "~1");
  return {
    bind: (field) => ({ $bindState: at(field) }),
    show: (field) => ({ $state: at(field) }),
    get: (field) => surface.state[field] as never,
    set: (field, value) => { surface.state[field] = value; surface.redraw(); },
    list: (field) => ({ path: at(field) }),
    is: (field, value) => ({ $state: at(field), eq: value }),
  };
}

// --------------------------------------------------------------- actions

// ------------------------------------------------- values worked out in atomd

/** A value atomd works out as it draws, from the state or the event, with no
 * round trip: what `len`, `add`, `cond`… give. */
export type Expr<T = unknown> = UiExpr & { readonly args?: unknown; readonly __value?: T };
/** A value, or one atomd works out (`form.show("draft")`, `len(…)`). */
export type Val<T> = T | Expr<T> | { $state: string } | { $item: string };

/** The event's value in an action's params (`$event`): the whole of it, or
 * a field of it (`event("key")`). An Input's `onKey` hears `{key, value,
 * count}`. */
export const event = <T = unknown>(path = ""): Expr<T> => ({ $event: path });
/** How many characters a text has, or items a list. */
export const len = (of: Val<string | readonly unknown[]>): Expr<number> => ({ $computed: "length", args: { list: of } });
/** The numbers added up. */
export const add = (...values: Val<number>[]): Expr<number> => ({ $computed: "add", args: { values } });
/** The numbers multiplied. */
export const mul = (...values: Val<number>[]): Expr<number> => ({ $computed: "multiply", args: { values } });
/** `value` kept between `min` and `max`. */
export const clamp = (value: Val<number>, min?: Val<number>, max?: Val<number>): Expr<number> =>
  ({ $computed: "clamp", args: { value, ...(min === undefined ? {} : { min }), ...(max === undefined ? {} : { max }) } });
/** A condition atomd checks (`form.is("tab", "done")`, `{ $event: "key", eq: " " }`). */
export type Test = { $state: string; eq?: unknown; neq?: unknown } | { $event: string; eq?: unknown; neq?: unknown } | { $item: string; eq?: unknown; neq?: unknown } | UiExpr;
/** `then` while `test` holds, else `otherwise`. */
export const cond = <T>(test: Test, then: Val<T>, otherwise: Val<T>): Expr<T> => ({ $cond: test, $then: then, $else: otherwise });

/** How an element moves (docs/ui-specs.md, `animate`): an entrance
 * (`fadeInUp`, `popIn`…), a loop (`spin`, `float`…), an attention move
 * (`shake`, `press`…) played each time `when` changes, and `x`/`y` (points
 * from its place) it glides to on a spring as they change. */
export type Motion = {
  enter?: string; loop?: string; attention?: string; when?: unknown;
  delay?: number; stagger?: number; duration?: number;
  x?: Val<number>; y?: Val<number>;
};
/** An element's `animate`: `<Box animate={animate({ x: mul(len(form.show("draft")), -7) })}>`. */
export const animate = (motion: Motion): Motion => motion;

/** Actions atomd runs itself, with no round trip: `onPress={act.open(path)}`. */
export const act = {
  /** Puts the caret into the `Input` or `Textarea` whose `id` is `id`. */
  focus: (id: string): UiAction => ({ action: "focus", params: { id } }),
  /** Plays a short sound: one of atomd's (`typewriter.key`, `typewriter.return`,
   * `click`, `success`…), an audio file of the vault, or an https address. */
  playSound: (sound: Val<string>, options: { volume?: Val<number>; rate?: Val<number> } = {}): UiAction =>
    ({ action: "playSound", params: { sound, ...options } }),
  /** Opens a note or a file (vault path) or a web address. */
  open: (target: string): UiAction => ({ action: "open", params: target.includes("://") ? { url: target } : { path: target } }),
  /** Runs a command (`atomd:new-note`, `<plugin>:<command>`); one that isn't
   * harmless asks first, in atomd's words. */
  command: (id: string): UiAction => ({ action: "command", params: { id } }),
  /** Sets a field of the surface's state. */
  set: <T extends Record<string, unknown>, K extends keyof T & string>(s: State<T>, field: K, value: T[K] | Expr<T[K]> | Expr): UiAction =>
    ({ action: "setState", params: { statePath: s.bind(field).$bindState, value } }),
  /** Runs `action` after asking (`message`, its `title`). */
  confirm: (action: UiAction, message: string, title?: string, danger = false): UiAction =>
    ({ ...action, confirm: { message, title, variant: danger ? "danger" : undefined } }),
};

// -------------------------------------------------------------- surfaces

type Handlers = Map<string, Record<string, Closure<unknown>[]>>;
/** `long`: an element with more children than `LONG`, drawn each time. */
type Compiled = { spec: UiSpec; handlers: Handlers; long?: { id: string; count: number } };
const LONG = 200;

class Surface {
  readonly alive = signal(true);
  readonly version = signal(0);
  readonly state: Record<string, unknown> = {};
  readonly cleanups: (() => void)[] = [];
  handlers: Handlers = new Map();
  /** Presses of what isn't an element: a bar's button, a card. */
  extra = new Map<string, Closure<unknown>>();
  /** A view's bar, read as it draws. */
  bar?: () => BarButton[];
  private last = "";
  private roots: Kid[] = [];
  private warned = false;

  constructor(readonly route: string, private readonly send: (spec: UiSpec | null, bar: BarButton[]) => void) {}

  /** Draws `render` once, untracked: a card, a preview. Its spec, or null. */
  once(render: () => Child): UiSpec | null {
    try {
      const compiled = within(this, () => compileKids(kids(render()), this.state));
      this.handlers = compiled.handlers;
      return compiled.spec;
    } catch (error) {
      console.error(`atomd/ui: ${this.route}: ${String((error as Error)?.message ?? error)}`);
      return null;
    }
  }

  /** Runs `render` once (its components with it), then draws it, again
   * as what it read changes. */
  start(render: () => Child) {
    this.roots = within(this, () => kids(render()));
    effect(() => {
      if (!this.alive()) return;
      this.version();
      within(this, () => this.draw());
    });
  }

  redraw() { this.version.set(this.version() + 1); }

  draw() {
    let compiled: Compiled;
    let bar: BarButton[] = [];
    try {
      bar = this.bar?.() ?? [];
      compiled = compileKids(this.roots, untracked(() => ({ ...this.state })));
    } catch (error) {
      console.error(`atomd/ui: ${this.route}: ${String((error as Error)?.message ?? error)}`);
      return;
    }
    this.handlers = compiled.handlers;
    if (compiled.long && !this.warned) {
      this.warned = true;
      console.warn(`atomd/ui: ${this.route}: "${compiled.long.id}" has ${compiled.long.count} children, each sent on every change. Keep the list in the state and draw it with <Each>, or show a page of it.`);
    }
    this.extra = new Map(bar.map((b) => [b.id, () => b.onPress()]));
    const text = JSON.stringify([compiled.spec, bar.map(({ id, icon, label }) => [id, icon, label])]);
    if (text === this.last) return;
    this.last = text;
    this.send(compiled.spec, bar);
  }

  /** Hears `event` (its value, its state), running what it was written to. */
  hear(event: UiEvent) {
    // Lists given to `Each` are the plugin's, sent again each draw.
    if (event.state) for (const [k, v] of Object.entries(event.state)) if (!k.startsWith("each:")) this.state[k] = v;
    const closures = this.handlers.get(event.id)?.[event.action] ?? [];
    const extra = event.action === "press" || event.action === "select" ? this.extra.get(event.id) : undefined;
    const item = event.params?.item;
    const index = event.params?.index;
    const heard = { ...event, item, index: typeof index === "number" ? index : undefined };
    batch(() => {
      for (const run of extra ? [...closures, extra] : closures) {
        try {
          const done = run(event.value, heard);
          if (done instanceof Promise) done.catch((e) => console.error(`atomd/ui: ${this.route} ${event.id}: ${String(e)}`));
        } catch (e) {
          console.error(`atomd/ui: ${this.route} ${event.id}: ${String(e)}`);
        }
      }
    });
  }

  close() {
    if (!this.alive()) return;
    this.alive.set(false);
    for (const done of this.cleanups.splice(0)) {
      try { done(); } catch (e) { console.error(String(e)); }
    }
    routes.delete(this.route);
  }
}

let drawing: Surface | null = null;
function within<T>(surface: Surface, run: () => T): T {
  const before = drawing;
  drawing = surface;
  try { return run(); } finally { drawing = before; }
}
function current(what: string): Surface {
  if (!drawing) throw new Error(`atomd/ui: call ${what} while a surface draws (in a component of a view, block or card)`);
  return drawing;
}

/** The buttons in the bar of the view being drawn, read as it draws:
 * call it in the view's components. */
export function toolbar(buttons: () => BarButton[]) {
  current("toolbar()").bar = buttons;
}

/** Runs `done` when the surface being drawn goes (its tab closes, the
 * block scrolls away and is dropped). Outside a surface, never. */
export function onGone(done: () => void) {
  if (drawing) drawing.cleanups.push(done);
  // In an NSH view (a panel, a component): when its owner goes.
  else cleanup(done);
}

const routes = new Map<string, Surface>();

function open(route: string, render: () => Child, send: (spec: UiSpec | null, bar: BarButton[]) => void): Surface {
  const surface = make_(route, send);
  surface.start(render);
  return surface;
}

function make_(route: string, send: (spec: UiSpec | null, bar: BarButton[]) => void = () => {}): Surface {
  routes.get(route)?.close();
  const surface = new Surface(route, send);
  routes.set(route, surface);
  return surface;
}

function routeOf(e: UiEvent): string {
  if (e.view === "block") return `block:${e.key}`;
  if (e.view.startsWith("margin:")) return `${e.view}:${e.path}:${e.card}`;
  if (e.leaf) return `leaf:${e.leaf}`;
  return e.view;
}

let listening = false;
function hearViewEvents() {
  if (listening) return;
  listening = true;
  host.on<UiEvent>("atomd.view.action", (e) => {
    routes.get(routeOf(e))?.hear(e);
  });
}

// ---------------------------------------------------------- compile

const ID = /^[A-Za-z0-9_.:-]{1,64}$/;

function hash(text: string): string {
  let a = 0x811c9dc5, b = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x5bd1e995);
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

function keyPart(key: Key): string {
  const text = Array.isArray(key) ? JSON.stringify(key) : String(key);
  return /^[A-Za-z0-9_-]{1,20}$/.test(text) ? text : hash(text);
}

/** A surface's elements as a spec, and the closures its events run. */
export function compile(root: Child, state: Record<string, unknown> = {}): Compiled {
  return compileKids(kids(root), state);
}

function compileKids(roots: readonly Kid[], state: Record<string, unknown>): Compiled {
  const elements: UiSpec["elements"] = {};
  const handlers: Handlers = new Map();
  const inEach: boolean[] = [];
  let long: Compiled["long"];

  const place = (node: Node, id: string): string => {
    if (elements[id]) throw new Error(`two elements have the id "${id}": give the items of a list different keys`);
    const el: Record<string, unknown> = { type: node.type };
    elements[id] = el as UiSpec["elements"][string];
    const props: Record<string, unknown> = {};
    const on: Record<string, UiAction | UiAction[]> = {};
    const options = node.text;
    for (const name of Object.keys(node.props)) {
      if (SKIP.has(name) || name in node.slots) continue;
      const value = node.props[name];
      if (value === undefined) continue;
      if (HANDLER.test(name) && (typeof value === "function" || typeof value === "object")) {
        const event = name[2].toLowerCase() + name.slice(3);
        const steps = (Array.isArray(value) ? value : [value]) as (Closure<unknown> | UiAction)[];
        const actions: UiAction[] = [];
        for (const step of steps) {
          if (typeof step === "function") {
            const mine = handlers.get(id) ?? {};
            (mine[event] ??= []).push(step);
            handlers.set(id, mine);
            if (!actions.some((a) => a.action === "emit")) {
              actions.push(inEach.length ? { action: "emit", params: { item: { $item: "" }, index: { $index: true } } } : { action: "emit" });
            }
          } else {
            actions.push(step);
          }
        }
        on[event] = actions.length === 1 ? actions[0] : actions;
        continue;
      }
      props[name] = cells(value, `${id}.${name}`);
    }
    if (options && props[options] === undefined) props[options] = textOfKids(node.kids);
    if (Object.keys(props).length) el.props = props;
    if (Object.keys(on).length) el.on = on;
    const visible = node.props.visible;
    if (visible !== undefined) el.visible = visible;
    if (node.repeat) {
      let path = node.repeat;
      if (typeof path !== "string") {
        state[`each:${id}`] = path;
        path = `/each:${id}`;
      }
      el.repeat = { statePath: path };
      inEach.push(true);
    }
    if (!options) {
      const children = list(node.kids, id);
      if (children.length) el.children = children;
      if (children.length > LONG && !node.repeat) long ??= { id, count: children.length };
    }
    for (const [slot, given] of Object.entries(node.slots)) {
      const ids = list(given, `${id}.${slot}`);
      if (ids.length) ((el.slots ??= {}) as Record<string, string[]>)[slot] = ids;
    }
    if (node.repeat) inEach.pop();
    return id;
  };

  // An element inside a prop (a table's cell) is placed beside the tree
  // and named there: `{ element: id }`.
  const cells = (value: unknown, at: string): unknown => {
    if (isNode(value)) return { element: place(value, idOf(at, 0, value.props.key as Key | undefined, value.props.id as string | undefined)) };
    if (Array.isArray(value)) {
      let out: unknown[] | undefined;
      value.forEach((v, i) => {
        const c = typeof v === "object" && v !== null ? cells(v, `${at}.${i}`) : v;
        if (c !== v) (out ??= value.slice())[i] = c;
      });
      return out ?? value;
    }
    return value;
  };

  const list = (given: readonly Kid[], parent: string): string[] => {
    const ids: string[] = [];
    const add = (value: unknown) => {
      if (value == null || typeof value === "boolean") return;
      if (Array.isArray(value)) { for (const v of value) add(v); return; }
      if (typeof value === "function") { add((value as () => unknown)()); return; }
      if (typeof value === "string" || typeof value === "number") {
        const text = String(value);
        if (!text.trim()) return;
        ids.push(place(make("Text", { text }, { text: "text" }), idOf(parent, ids.length, undefined, undefined)));
        return;
      }
      if (!isNode(value)) throw new TypeError(notElement(value));
      ids.push(place(value, idOf(parent, ids.length, value.props.key as Key | undefined, value.props.id as string | undefined)));
    };
    for (const kid of given) add(kid);
    return ids;
  };

  const rootIds = list(roots, "r");
  const root = rootIds.length === 1 ? rootIds[0] : place(make("Column", { gap: 12 }, {}), "root");
  if (rootIds.length !== 1) (elements[root] as Record<string, unknown>).children = rootIds;
  const spec: UiSpec = { root, elements };
  if (Object.keys(state).length) spec.state = { ...state };
  return { spec, handlers, long };
}

function idOf(parent: string, index: number, key: Key | undefined, own: string | undefined): string {
  if (own !== undefined) {
    if (!ID.test(own)) throw new Error(`the id "${own}" isn't one atomd takes: letters, digits, _ - . : (64 at most)`);
    return own;
  }
  const id = key === undefined || key === null ? `${parent}.${index}` : `${parent}:${keyPart(key)}`;
  return id.length <= 64 ? id : "h" + hash(id);
}

function textOfKids(given: readonly Kid[]): string {
  let out = "";
  const add = (value: unknown) => {
    if (value == null || typeof value === "boolean") return;
    if (Array.isArray(value)) { for (const v of value) add(v); return; }
    if (typeof value === "function") { add((value as () => unknown)()); return; }
    if (isNode(value)) throw new TypeError("atomd/ui: a text's children are text, not elements");
    out += String(value);
  };
  for (const kid of given) add(kid);
  return out;
}

// --------------------------------------------------------- components

/** Draws `children(item)` for each item of a list, in atomd: one row's
 * elements, however long the list. `of` is a list kept in the state
 * (`form.list("rows")`) or the items themselves (a loaded list). Closures
 * in it hear the item (`event.item`, `event.index`). */
export function Each<I>(props: { of: ListOf<readonly I[]> | ListOf<I[]> | readonly I[]; gap?: number; children: (item: Item<I>) => Child }): Node {
  const item: Item<I> = {
    show: (field = "") => ({ $item: field }),
    bind: (field) => ({ $bindItem: field }),
  };
  const of = props.of;
  return make("Column", { gap: props.gap ?? 8, children: () => props.children(item) }, { children: true }, Array.isArray(of) ? of : (of as ListOf<I[]>).path);
}

/** Draws a loaded value's four states: loading, failed (with a retry),
 * empty (`empty` says why), and the value (`children`); above it, why a
 * `change` failed, or that atomd is still indexing. */
export function Async<T>(props: {
  of: Loaded<T>;
  empty?: string;
  /** The icon above it (default: a list). */
  emptyIcon?: IconName;
  /** Whether the value counts as empty (default: null, or a list with none). */
  isEmpty?: (value: NonNullable<T>) => boolean;
  /** What a failed load says (default: atomd's words for the error). */
  error?: (error: unknown) => string;
  gap?: number;
  children: (value: NonNullable<T>) => Child;
}): Node {
  return make("Column", {
    gap: props.gap ?? 10,
    children: () => {
      const r = props.of;
      const value = r();
      const error = r.error();
      if (error !== undefined) {
        return [
          make("Alert", { type: "error", message: props.error ? props.error(error) : errorText(error) }, {}),
          make("Button", { label: words("retry"), variant: "outline", onPress: () => r.reload() }, { text: "label" }),
        ];
      }
      const failed = r.failure();
      const note = failed !== undefined ? make("Alert", { type: "error", message: failed }, {})
        : r.waiting() ? make("Text", { text: words("indexing"), tone: "muted", size: "xs" }, { text: "text" }) : null;
      if (value === undefined) return note ?? [0, 1, 2].map((i) => make("Skeleton", { key: i, height: 18 }, {}));
      const empty = value === null || (props.isEmpty ? props.isEmpty(value as NonNullable<T>) : Array.isArray(value) && value.length === 0);
      if (empty) return [note, make("Empty", { icon: props.emptyIcon ?? "list", title: props.empty ?? words("empty") }, {})];
      return [note, props.children(value as NonNullable<T>)];
    },
  }, { children: true });
}

// --------------------------------------------------------------- data

/** A value loaded from atomd: `r()` is it (undefined until the first load). */
export type Loaded<T> = {
  (): T | undefined;
  loading(): boolean;
  /** The last load's error (the value stays). */
  error(): unknown;
  /** Waiting for atomd's index to be ready (it retries). */
  waiting(): boolean;
  reload(): void;
  /** Shows `optimistic(value)` at once, runs `write`, and on a failure puts
   * the value back, loads again, and says why (`say`, else atomd's words)
   * where the value shows (`failure()`, which `Async` draws). Whether it went. */
  change(optimistic: (value: T) => T, write: () => Promise<unknown>, say?: (error: unknown) => string): Promise<boolean>;
  /** Why the last `change` failed, until the next one or a `reload()`. */
  failure(): string | undefined;
};

/** What makes a loaded value stale: the vault's files once atomd's index
 * has them (`vault`), the editor's document (`editor`), settings. */
export type Staleness = "vault" | "editor" | "settings" | "plugin" | "block";

const STALE: Record<Staleness, string[]> = {
  vault: ["atomd.vault.changed"],
  editor: ["atomd.editor.fileChanged", "atomd.editor.edited"],
  settings: ["atomd.settings.changed"],
  // In a panel: what the plugin tells it (`connect().changed` picks `serve`'s news).
  plugin: ["atomd.panel.message"],
  // A placed block's tables changed (`Placed.changed` picks its own).
  block: ["atomd.block.changed"],
};
/** One reason to load again: a kind, or a kind and which of its events
 * count (`when(data, name)`: e.g. only changes to notes a query reads). */
export type Reload = Staleness | { on: Staleness; when: (data: any, name: string) => boolean };

type Heard = { name: string; data: unknown };
const stale = new Map<Staleness, Set<(heard: Heard[]) => void>>();
// Each kind's events, 80 ms of them at a time, go to each listener once.
function onStale(kind: Staleness, run: (heard: Heard[]) => void): () => void {
  let set = stale.get(kind);
  if (!set) {
    const fresh = new Set<(heard: Heard[]) => void>();
    set = fresh;
    stale.set(kind, fresh);
    let heard: Heard[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    for (const name of STALE[kind]) {
      host.on(name, (data: unknown) => {
        if (heard.length < 64) heard.push({ name, data });
        if (timer !== undefined) return;
        timer = setTimeout(() => {
          const batch = heard;
          heard = [];
          timer = undefined;
          for (const f of [...fresh]) f(batch);
        }, 80);
      });
    }
  }
  set.add(run);
  return () => set!.delete(run);
}

// Asks again soon, then each second for about 20s: the index says it is
// ready only when asked, so a longer wait would show "Indexing" that long
// after it is.
const RETRIES = [250, 500, ...Array<number>(19).fill(1000)];
const notReady = (e: unknown) => /index is not ready|ERR_NOT_READY/i.test(String((e as Error)?.message ?? e));

/** Loads `load()` and again when a signal it read before its first
 * `await` changes, when `reloadOn` says it went stale, and on `reload()`.
 * Only the latest load counts. An index that isn't ready yet (`ready:
 * false` in the answer, or the error) is waited for, up to 15 s. */
export function resource<T>(load: () => Promise<T> | T, options: { reloadOn?: Reload[] } = {}): Loaded<T> {
  const value = signal<T | undefined>(undefined);
  const error = signal<unknown>(undefined);
  const loading = signal(false);
  const waiting = signal(false);
  const failure = signal<string | undefined>(undefined);
  const again = signal(0);
  const alive = signal(true);
  let seq = 0;
  let retries = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const reload = () => again.set(again() + 1);
  const wait = () => {
    const delay = RETRIES[retries++];
    if (delay === undefined) { waiting.set(false); error.set(new Error("ERR_NOT_READY")); return true; }
    waiting.set(true);
    if (timer === undefined) timer = setTimeout(() => { timer = undefined; reload(); }, delay);
    return true;
  };
  effect(() => {
    if (!alive()) return;
    again();
    const n = ++seq;
    let pending: Promise<T>;
    try { pending = Promise.resolve(load()); } catch (e) { pending = Promise.reject(e); }
    untracked(() => loading.set(true));
    pending.then((v) => {
      if (n !== seq || !alive()) return;
      const unready = typeof v === "object" && v !== null && (v as { ready?: unknown }).ready === false;
      batch(() => {
        value.set(v);
        error.set(undefined);
        loading.set(false);
        if (!(unready && wait())) { retries = 0; waiting.set(false); }
      });
    }, (e) => {
      if (n !== seq || !alive()) return;
      batch(() => {
        loading.set(false);
        if (notReady(e) && wait()) return;
        error.set(e);
      });
    });
  });
  const unsubscribe = (options.reloadOn ?? []).map((why) => {
    const kind = typeof why === "string" ? why : why.on;
    const when = typeof why === "string" ? undefined : why.when;
    return onStale(kind, (heard) => {
      // 64 events in one go: too many to tell, so it counts.
      if (when && heard.length < 64 && !heard.some((h) => when(h.data, h.name))) return;
      retries = 0;
      reload();
    });
  });
  const stop = () => {
    alive.set(false);
    if (timer !== undefined) clearTimeout(timer);
    for (const u of unsubscribe) u();
  };
  onGone(stop);
  const r = (() => value()) as Loaded<T>;
  r.loading = () => loading();
  r.error = () => error();
  r.waiting = () => waiting();
  r.failure = () => failure();
  r.reload = () => { retries = 0; failure.set(undefined); reload(); };
  r.change = async (optimistic, write, say) => {
    const before = untracked(() => value());
    batch(() => {
      failure.set(undefined);
      if (before !== undefined) value.set(optimistic(before));
    });
    try {
      await write();
      return true;
    } catch (e) {
      batch(() => {
        if (before !== undefined) value.set(before);
        failure.set(say ? say(e) : errorText(e));
      });
      reload();
      return false;
    }
  };
  return r;
}

// ---------------------------------------------------------- the words

const WORDS: Record<string, Record<string, string>> = {
  en: { unavailable: "The vault's index isn't ready yet.", retry: "Try again", empty: "Nothing here", indexing: "Indexing the vault…", conflict: "It changed meanwhile. Showing it as it is now.", denied: "The plugin may not do that.", failed: "That didn't work: %s" },
  "zh-CN": { unavailable: "库的索引还没准备好。", retry: "重试", empty: "这里还没有内容", indexing: "正在索引库…", conflict: "内容刚被改过，已显示最新的。", denied: "插件没有这个权限。", failed: "没有成功：%s" },
  "zh-TW": { unavailable: "庫的索引還沒準備好。", retry: "重試", empty: "這裡還沒有內容", indexing: "正在索引庫…", conflict: "內容剛被改過，已顯示最新的。", denied: "外掛沒有這個權限。", failed: "沒有成功：%s" },
};
const appLocale = signal("en");
whenBound((h) => appLocale.set(String((h.params as { locale?: string }).locale ?? "en")));
host.on<{ locale: string }>("atomd.app.changed", (app) => { if (app.locale !== appLocale()) appLocale.set(app.locale); });
/** The app's language, as a signal: a surface that read it draws again
 * when it changes. */
export const locale = () => appLocale();

function words(key: string): string {
  const tag = locale();
  return (WORDS[tag] ?? WORDS[tag.split("-")[0]] ?? WORDS.en)[key] ?? WORDS.en[key];
}

/** An error as a person reads it. */
export function errorText(e: unknown): string {
  const text = String((e as Error)?.message ?? e);
  if (text.includes("ERR_CONFLICT")) return words("conflict");
  if (notReady(text)) return words("unavailable");
  if (text.includes("ERR_ACCESS_DENIED")) return words("denied");
  return words("failed").replace("%s", text.replace(/^Error:\s*/, ""));
}

// ----------------------------------------------------------- surfaces

/** A button in a view's bar. */
export type BarButton = { id: string; icon: IconName; label?: string; onPress: () => unknown };

/** What a view's draw is given. */
export type ViewContext = { leaf: string; view: string; state: unknown };

/** Draws the plugin's view `id` (`contributes.views`) in each tab that
 * shows it (on the phone, its tab is the right drawer); `toolbar()` in it
 * sets its bar's buttons. */
export function view(id: string, render: (tab: ViewContext) => Child) {
  hearViewEvents();
  const show = (tab: ViewContext, route: string, target: { leaf?: string; view?: string }) => {
    open(route, () => render(tab), (spec, bar) => {
      host.post("atomd.view.render", {
        ...target,
        content: spec && { actions: bar.map(({ id, icon, label }) => ({ id, icon, label })), spec },
      });
    });
  };
  host.on<{ leaf: string; view: string; state: unknown }>("atomd.view.opened", (tab) => {
    if (tab.view === id) show(tab, `leaf:${tab.leaf}`, { leaf: tab.leaf });
  });
  host.on<{ leaf: string }>("atomd.view.closed", ({ leaf }) => routes.get(`leaf:${leaf}`)?.close());
}

/** A fenced code block atomd asks a plugin to draw. */
export type CodeBlock = { key: string; language: string; source: string; path: string };

const BLOCKS_MAX = 256;
const blockOrder: string[] = [];
function keepBlock(route: string) {
  const at = blockOrder.indexOf(route);
  if (at >= 0) blockOrder.splice(at, 1);
  blockOrder.push(route);
  while (blockOrder.length > BLOCKS_MAX) routes.get(blockOrder.shift()!)?.close();
}

/** A placed block's own (`contributes.blocks`): its inputs as bound in this
 * vault, and its state where it is placed. */
export type Placed<I, S> = {
  /** Its inputs: a table `{path, table}` (give it to `rowsOf`), a field its
   * id (`row.cells[inputs.date]`), a value as chosen; `null` for an optional
   * one left unbound. */
  inputs: I;
  /** Its state as last saved (16 KB at most), or null. */
  state: S | null;
  /** Keeps `state` where it is placed: in the table's view, in the note's block. */
  save(state: S): Promise<null>;
  /** When a table its inputs bind changed (its rows or fields), for a
   * `resource`'s `reloadOn`: `resource(() => rowsOf(inputs.cards), { reloadOn: [view.changed] })`. */
  changed: Reload;
};
/** A table's view drawn by one of the plugin's blocks. */
export type TableView<I, S> = Placed<I, S> & {
  key: string;
  block: string;
  /** The table showing it (vault path). */
  path: string;
  /** The row selected in the table, as `rowsOf` gives rows; null when none. */
  selected: () => TableRow | null;
};
/** What a block keeps of its state across versions: `stateVersion` saved
 * with it, and `migrate` from an older one (none: the old state is dropped). */
export type BlockOptions<S> = { stateVersion?: number; migrate?: (old: Record<string, unknown>, from: number) => S | null };

type Rendered = { key: string; block: string; surface: string; path: string; inputs: Record<string, unknown>; state: unknown; selected?: TableRow | null; source?: string };
const placed = new Map<string, (b: Rendered) => void>();
const selections = new Map<string, ReturnType<typeof signal<TableRow | null>>>();
let hearingBlocks = false;
function hearBlocks() {
  if (hearingBlocks) return;
  hearingBlocks = true;
  host.on<Rendered>("atomd.block.render", (b) => placed.get(`${b.surface}:${b.block}`)?.(b));
  host.on<{ key: string; selected: TableRow | null }>("atomd.block.selected", (e) => selections.get(e.key)?.set(e.selected));
  host.on<{ key: string }>("atomd.block.hidden", ({ key }) => {
    selections.delete(key);
    routes.get(`block:${key}`)?.close();
  });
}

function restore<S>(raw: unknown, options: BlockOptions<S>): S | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const { $v, ...data } = raw as Record<string, unknown>;
  const have = typeof $v === "number" ? $v : 0;
  if (have === (options.stateVersion ?? 0)) return data as S;
  try { return options.migrate?.(data, have) ?? null; } catch (e) { console.error(`atomd/ui: migrating a block's state: ${String(e)}`); return null; }
}

function placedOf<I, S>(b: Rendered, options: BlockOptions<S>): Placed<I, S> {
  return {
    inputs: b.inputs as I,
    state: restore<S>(b.state, options),
    changed: { on: "block", when: (data: { key?: string }) => data?.key === b.key },
    save: (state: S) => host.call<null>("atomd.block.setState", {
      key: b.key, state: options.stateVersion ? { ...state, $v: options.stateVersion } : state,
    }),
  };
}

/** Draws fenced code blocks of `language` (`contributes.codeBlocks`). */
export function block(language: string, render: (block: CodeBlock) => Child) {
  hearViewEvents();
  host.on<CodeBlock>("atomd.codeBlock.render", (b) => {
    if (b.language !== language) return;
    showBlock(b, () => render(b));
  });
}

/** A formula atomd asks the plugin to draw (`contributes.math`). */
export type Formula = { key: string; tex: string; display: boolean; path: string };
/** A formula's picture: a `data:` image, its size in em of the text around
 * it, its foot `baseline` em below the line's baseline; or why it can't be
 * drawn. */
export type FormulaPicture = { src: string; width: number; height: number; baseline?: number } | { error: string };

/** Draws every formula (`$…$`, `$$…$$`) in notes (`contributes.math`). */
export function math(render: (formula: Formula) => FormulaPicture | Promise<FormulaPicture>) {
  host.on<Formula>("atomd.math.render", async (f) => {
    let picture: FormulaPicture;
    try { picture = await render(f); } catch (e) { picture = { error: String(e) }; }
    host.post("atomd.ui.math", { key: f.key, ...picture });
  });
}

function showBlock(b: { key: string }, draw: () => Child) {
  const route = `block:${b.key}`;
  keepBlock(route);
  open(route, draw, (spec) => spec && host.post("atomd.ui.block", { key: b.key, spec }));
}

/** Draws the Markdown blocks of the plugin's block `id` (`contributes.blocks`
 * with `markdown` among its `surfaces`: a fence of the word `id`, its body the
 * bindings), given their inputs and state. */
export function markdownBlock<I extends Record<string, unknown> = Record<string, any>, S extends Record<string, unknown> = Record<string, unknown>>(
  id: string,
  render: (block: CodeBlock & Placed<I, S>) => Child,
  options: BlockOptions<S> = {},
) {
  hearViewEvents();
  hearBlocks();
  placed.set(`markdown:${id}`, (b) => {
    const block = { key: b.key, language: id, source: b.source ?? "", path: b.path, ...placedOf<I, S>(b, options) };
    showBlock(block, () => render(block));
  });
}

/** Draws a table's views of the plugin's block `id` (`contributes.blocks`
 * with `tableView` among its `surfaces`), given their inputs, state and
 * the selected row. */
export function tableView<I extends Record<string, unknown> = Record<string, any>, S extends Record<string, unknown> = Record<string, unknown>>(
  id: string,
  render: (view: TableView<I, S>) => Child,
  options: BlockOptions<S> = {},
) {
  hearViewEvents();
  hearBlocks();
  placed.set(`tableView:${id}`, (b) => {
    const selected = signal<TableRow | null>(b.selected ?? null);
    selections.set(b.key, selected);
    const view: TableView<I, S> = { key: b.key, block: b.block, path: b.path, selected: () => selected(), ...placedOf<I, S>(b, options) };
    const route = `block:${b.key}`;
    open(route, () => render(view), (spec) => spec && host.post("atomd.ui.block", { key: b.key, spec }));
  });
}

/** In a panel that draws a block (`contributes.blocks` with `kind: "app"`): the
 * instance it draws, as `tableView` gives one: its `inputs` as bound in this
 * vault, its `state`, `save`, the table's `selected` row (a signal read), and
 * `changed` for a `resource`'s `reloadOn`. The panel reads and writes the bound
 * table itself (`rowsOf(view.inputs.days)`, `updateRow` …), allowed while it shows.
 *
 *     const view = blockInstance<{ days: TableRef; date: string }>();
 *     const rows = resource(() => rowsOf(view.inputs.days), { reloadOn: [view.changed] });
 */
export function blockInstance<I extends Record<string, unknown> = Record<string, any>, S extends Record<string, unknown> = Record<string, unknown>>(
  options: BlockOptions<S> = {},
): TableView<I, S> {
  const b = (host.params as { block?: Rendered }).block;
  if (!b || typeof b.key !== "string") throw new Error("atomd/ui: blockInstance() is for the panel of a block (contributes.blocks, kind: \"app\")");
  const selected = signal<TableRow | null>(b.selected ?? null);
  host.on<{ key: string; selected: TableRow | null }>("atomd.block.selected", (e) => { if (e.key === b.key) selected.set(e.selected); });
  return { key: b.key, block: b.block, path: b.path, selected: () => selected(), ...placedOf<I, S>(b, options) };
}

/** An embed of a file atomd asks a plugin to draw (`contributes.embeds`):
 * `path` the embedded file, `in` the file the embed sits in. */
export type Embed = { key: string; path: string; subpath: string | null; in: string };

/** Draws embeds of the file types the manifest's `embeds` name. */
export function embed(render: (embed: Embed) => Child) {
  hearViewEvents();
  host.on<Embed>("atomd.embed.render", (e) => {
    const route = `block:${e.key}`;
    keepBlock(route);
    open(route, () => render(e), (spec) => spec && host.post("atomd.ui.block", { key: e.key, spec }));
  });
}

/** Draws the plugin's spec settings page (`contributes.settingsView`). */
export function settings(render: () => Child) {
  hearViewEvents();
  host.on("atomd.settings.opened", () => {
    open("settings", render, (spec) => host.post("atomd.view.render", { view: "settings", content: spec && { spec } }));
  });
  host.on("atomd.settings.closed", () => routes.get("settings")?.close());
}

/** Draws toolbar item `item`'s popover (`contributes.toolbarItems`,
 * `popover`) while it is open. */
export function popover(item: string, render: (context: unknown) => Child) {
  hearViewEvents();
  host.on<{ item: string; context: unknown }>("atomd.toolbar.opened", (e) => {
    if (e.item !== item) return;
    open(`popover:${item}`, () => render(e.context), (spec) => host.post("atomd.view.render", { view: `popover:${item}`, content: spec && { spec } }));
  });
  host.on<{ item: string }>("atomd.toolbar.closed", (e) => {
    if (e.item === item) routes.get(`popover:${item}`)?.close();
  });
}

/** A link's preview card: its title and body. */
export type Preview = { title?: string; body: Child };

/** Answers link previews (`contributes.linkPreview`): `null` for none. */
export function linkPreview(render: (link: { href: string; path: string }) => Preview | null | Promise<Preview | null>) {
  hearViewEvents();
  host.on<{ seq: number; href: string; path: string }>("atomd.link.preview", async ({ seq, href, path }) => {
    let preview: Preview | null = null;
    try { preview = await render({ href, path }); } catch (e) { console.error(`atomd/ui: link preview: ${String(e)}`); }
    if (!preview) { host.call("atomd.link.preview", { seq, spec: null }).catch(() => {}); return; }
    // A preview shows once: drawn now, its closures kept until the next.
    const body = preview.body;
    const spec = make_("linkPreview").once(() => body);
    host.call("atomd.link.preview", { seq, title: preview.title ?? null, spec }).catch(() => {});
  });
}

/** A modal's answer: the button pressed (null: dismissed), and its state. */
export type ModalAnswer = { button: string | null; state: Record<string, unknown> };

let modals = 0;
/** Shows a modal drawing `render` until a button closes it, or `close`
 * (given to `render`) does: `close("picked")` answers as that button.
 * Waits for the user (no timeout). */
export async function modal(options: {
  title: string;
  buttons?: { id: string; label: string; variant?: "primary" | "danger" }[];
  size?: "small" | "medium" | "large" | "full";
}, render: (close: (button?: string) => Promise<null>) => Child): Promise<ModalAnswer> {
  hearViewEvents();
  const id = `m${++modals}`;
  const close = (button?: string) => host.call<null>("atomd.dialog.close", { id, button });
  let first: UiSpec | null = null;
  let shown = false;
  const surface = open(`modal:${id}`, () => render(close), (spec) => {
    if (!shown) { first = spec; return; }
    host.post("atomd.view.render", { view: `modal:${id}`, content: spec && { spec } });
  });
  shown = true;
  try {
    const answer = await host.call<{ button: string | null; state?: Record<string, unknown> } | null>("atomd.dialog.show", {
      id, title: options.title, spec: first ?? undefined, buttons: options.buttons, size: options.size,
    }, { timeout: 0 });
    return { button: answer?.button ?? null, state: { ...surface.state, ...(answer?.state ?? {}) } };
  } finally {
    surface.close();
  }
}

/** A card in a margin, its body in JSX; `onSelect` runs when it's pressed,
 * an action's `onPress` when its button is. */
export type MarginItem = Omit<MarginCard, "spec" | "actions"> & {
  body?: Child;
  onSelect?: () => unknown;
  actions?: { id: string; icon: IconName; label?: string; onPress: () => unknown }[];
};

/** Margin `id` (`contributes.margins`) of the notes: cards are data you
 * place (`from`, `to` as `atomd.editor.readTextBlocks` gives them, at its
 * `version`); their bodies are JSX. */
export function margin(id: string) {
  hearViewEvents();
  const shown = new Map<string, string[]>();
  return {
    /** Replaces the cards beside note `path`. */
    show(path: string, version: number, cards: MarginItem[]) {
      for (const route of shown.get(path) ?? []) routes.get(route)?.close();
      const routesOf: string[] = [];
      const out: MarginCard[] = cards.map(({ body, onSelect, actions, ...card }) => {
        const route = `margin:${id}:${path}:${card.id}`;
        routesOf.push(route);
        const surface = make_(route);
        const spec = body === undefined ? undefined : surface.once(() => body) ?? undefined;
        if (onSelect) surface.extra.set(card.id, () => onSelect());
        for (const a of actions ?? []) surface.extra.set(a.id, () => a.onPress());
        return { ...card, actions: actions?.map(({ id, icon, label }) => ({ id, icon, label })), spec };
      });
      shown.set(path, routesOf);
      return host.call("atomd.editor.setMargin", { path, margin: id, version, cards: out });
    },
    /** Takes the cards beside `path` away. */
    clear(path: string) {
      for (const route of shown.get(path) ?? []) routes.get(route)?.close();
      shown.delete(path);
      return host.call("atomd.editor.setMargin", { path, margin: id, version: 0, cards: [] });
    },
  };
}
