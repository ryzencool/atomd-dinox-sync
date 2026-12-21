# atomd.workspace

### atomd.workspace.openFile

Opens notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; line?: number; heading?: string }
Result: null
```

### atomd.workspace.get

Sees your tabs and splits (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: WorkspaceState
```

### atomd.workspace.apply

Can rearrange and close your tabs (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { rev: number; ops: WorkspaceOp[] }
Result: { rev: number; leaves: string[] }
```

### atomd.workspace.decorateTab

Marks your tabs (API 2.0). Use post. Grant via name or matching pattern in capabilities.host.

```ts
Data: { leaf: string; badge?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; icon?: string; tooltip?: string }
Result: none
```

### atomd.workspace.decorateFiles

Marks files in the sidebar (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { set?: string; files: Record<string, { icon?: string; glyph?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; badge?: string; tooltip?: string }> | null }
Result: null
```

### atomd.workspace.getContext

Sees what you are looking at: the current document, its selection and the tabs shown (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: WorkspaceContext
```
