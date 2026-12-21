// The host every helper of this SDK calls (`call`, `post`, `on`, `params`).
// In the plugin's own engines (its background, its panels) it is NSH's
// `host`, which atomd answers. A components part runs inside atomd's
// engine instead (`components()`, `./components`): there the same calls go
// to the host atomd's root binds to the plugin when it registers, so the
// helpers are the same in both. `atomd plugin sync` rewrites this file.
import { host as engine } from "nsh";

/** What the helpers reach atomd through. */
export type Host = {
  call<T = unknown>(name: string, data?: unknown, options?: unknown): Promise<T>;
  post(name: string, data?: unknown): void;
  on<T = unknown>(name: string, listener: (data: T) => void): () => void;
  readonly params: unknown;
};

// A components part says so as its modules load (`./parts`); the plugin's
// own engines never do. Its modules all load before the first microtask
// runs, so what they ask meanwhile waits until it is known whose host
// answers: NSH's in the plugin's engines, the root's in a part.
let part = false;
let bound: Host | null = null;
/** What was asked before the host was bound: done once it is. */
const waiting: Array<(host: Host) => void> = [];
void Promise.resolve().then(() => {
  if (!part && !bound) bindHost(engine as unknown as Host);
});

/** This code is a components part's (`./parts`): the root binds its host. */
export function inPart() {
  part = true;
}

/** Binds the host a components part's calls go to (`components()`). */
export function bindHost(to: Host) {
  bound = to;
  for (const run of waiting.splice(0)) run(to);
}

/** Runs `fn` with the host once there is one: as the plugin's own engine
 * has loaded its code, or when the root binds it in a components part. */
export function whenBound(fn: (host: Host) => void) {
  if (bound) fn(bound);
  else waiting.push(fn);
}

export const host: Host = {
  call<T>(name: string, data?: unknown, options?: unknown): Promise<T> {
    if (bound) return bound.call<T>(name, data, options);
    return new Promise<T>((resolve, reject) => waiting.push((h) => h.call<T>(name, data, options).then(resolve, reject)));
  },
  post(name: string, data?: unknown) {
    if (bound) bound.post(name, data);
    else waiting.push((h) => h.post(name, data));
  },
  on<T>(name: string, listener: (data: T) => void): () => void {
    if (bound) return bound.on<T>(name, listener);
    let off: (() => void) | null = null;
    let gone = false;
    waiting.push((h) => { if (!gone) off = h.on<T>(name, listener); });
    return () => { gone = true; off?.(); };
  },
  get params(): unknown {
    return (bound ?? (part ? null : engine))?.params ?? {};
  },
};
