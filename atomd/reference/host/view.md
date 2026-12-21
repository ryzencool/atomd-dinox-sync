# atomd.view

### atomd.view.render

Shows its views (API 2.0). Use call or post. Grant via contributes.views, a spec settings view, or capabilities.host.

```ts
Data: { view?: string; leaf?: string; content: ViewContent | null }
Result: null
```

### atomd.view.open

Opens its views in tabs (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { view: string; state?: unknown; focus?: boolean; placement?: "tab" | "split" | "left" | "right" | "bottom" }
Result: { leaf: string }
```

### atomd.view.close

Closes its tabs (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string }
Result: null
```

### atomd.view.list

Lists its tabs (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: void
Result: Leaf[]
```

### atomd.view.setState

Keeps its tabs' state (API 2.0). Use call or post. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; state: unknown }
Result: null
```

### atomd.view.setHeader

Names its tabs (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; header: ViewHeader | null }
Result: null
```

### atomd.view.setTitle

Names its tabs (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; title?: string; icon?: string }
Result: null
```

### atomd.view.setContext

Tells what its tabs show (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; context: ViewContext | null }
Result: null
```

### atomd.view.popOut

Opens its tabs in windows of their own, kept on top when you allow it (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; onTop?: boolean }
Result: null
```

### atomd.view.move

Moves its tabs between the main area and the docks (API 2.0). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; placement: "tab" | "left" | "right" | "bottom" }
Result: null
```
