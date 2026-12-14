# Drops

A view takes files and folders dragged onto its tabs from the sidebar's
tree (API 1.41): a reading list, a set of notes an assistant answers from,
a board's cards. It names what it takes, and atomd does the rest:

```json
"views": [{ "id": "refs", "title": "References", "kind": "app", "placement": "left",
            "source": "panels/Refs.tsx", "entry": "panels/refs/bundle.js",
            "drops": ["file", "folder"] }]
```

```ts
import { onDrop } from "./atomd";
onDrop(({ kind, paths }) => addAll(kind, paths));
```

- A drag starts on a row of the tree: a file (the selected files when it
  is among them) or a folder. atomd draws where it may land, over the
  view, lit while the pointer is over it, so the view draws nothing for it
  and the plugin isn't woken until the drop.
- The drop is `atomd.view.event` with `action: "drop"` and `value:
  {kind: "file" | "folder", paths, x, y}`: paths in the vault, `x`, `y`
  where in the tab. Read them with `vault.read` as any (it needs that
  permission; the drop grants nothing).
- Only from within atomd, not from other apps (yet), and not on the phone,
  where there is no tree to drag from.
