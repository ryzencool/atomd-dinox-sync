# Why this shape

| Need | How |
|---|---|
| Runs without anything installed | QuickJS ships inside atomd: no Node, no Python |
| Can only do what it declares | NSH capabilities: a call needs the plugin's declaration and atomd's grant, else `ERR_ACCESS_DENIED` |
| Can't hang or bloat the app | NSH limits per VM (heap, time per call, nodes); a stopped VM stays stopped |
| Talks to the app | `host.call` / `host.post` / `host.on`, every name a capability |
| Looks like atomd | declarative views drawn by atomd (below) |

A plugin's views are data drawn by atomd (Views, below), or, since API 1.11,
its own TSX app drawn inside atomd's window (Panels, below): a nested
`AppView`, which since NSH 0.8.0 mounts its root in itself.
