# atomd.view

### atomd.view.setState

Keeps its tabs' state (API 1.5). Use call or post. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; state: unknown }
Result: null
```

### atomd.view.setHeader

Names its tabs (API 1.39). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; header: ViewHeader | null }
Result: null
```

### atomd.view.setTitle

Names its tabs (API 1.5). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; title?: string; icon?: string }
Result: null
```

### atomd.view.setContext

Tells what its tabs show (API 1.32). Use call. Grant via contributes.views or capabilities.host.

```ts
Data: { leaf: string; context: ViewContext | null }
Result: null
```
