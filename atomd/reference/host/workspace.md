# atomd.workspace

### atomd.workspace.open

Opens notes (API 1.1). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; line?: number; heading?: string }
Result: null
```

### atomd.workspace.openView

Opens its views in tabs (API 1.5). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { view: string; state?: unknown; focus?: boolean; placement?: "tab" | "split" | "left" | "right" | "bottom" }
Result: { leaf: string }
```

### atomd.workspace.closeView

Closes its tabs (API 1.5). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string }
Result: null
```

### atomd.workspace.leaves

Lists its tabs (API 1.5). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: void
Result: Leaf[]
```

### atomd.workspace.get

Sees your tabs and splits (API 1.15). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: WorkspaceState
```

### atomd.workspace.apply

Can rearrange and close your tabs (API 1.15). Use call. Grant via exact name in capabilities.host.

```ts
Data: { rev: number; ops: WorkspaceOp[] }
Result: { rev: number; leaves: string[] }
```

### atomd.workspace.decorate

Marks your tabs (API 1.15). Use post. Grant via name or matching pattern in capabilities.host.

```ts
Data: { leaf: string; badge?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; icon?: string; tooltip?: string }
Result: none
```

### atomd.workspace.popOut

Opens its tabs in windows of their own, kept on top when you allow it (API 1.49). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; onTop?: boolean }
Result: null
```

### atomd.workspace.moveLeaf

Moves its tabs between the main area and the docks (API 1.32). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; placement: "tab" | "left" | "right" | "bottom" }
Result: null
```

### atomd.workspace.context

Sees what you are looking at: the current document, its selection and the tabs shown (API 1.32). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: WorkspaceContext
```
