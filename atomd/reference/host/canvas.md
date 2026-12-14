# atomd.canvas

### atomd.canvas.read

Reads whiteboards (API 1.42). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: { path: string; rev: string; nodes: CanvasNode[]; edges: CanvasEdge[] }
```

### atomd.canvas.apply

Edits whiteboards (API 1.42). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; rev?: string; ops: CanvasOp[] }
Result: { rev: string; ids: string[] }
```
