# atomd.ui

### atomd.ui.render

Shows its views (API 1.0). Use call or post. Grant via contributes.views, a spec settings view, or capabilities.host.

```ts
Data: { view?: string; leaf?: string; content: ViewContent | null }
Result: null
```

### atomd.ui.notify

Shows notices (API 1.0). Use call or post. Grant via name or matching pattern in capabilities.host.

```ts
Data: { message: string }
Result: null
```

### atomd.ui.prompt

Asks you for text (API 1.1). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { title: string; placeholder?: string; value?: string; multiline?: boolean; confirmLabel?: string }
Result: string | null
```

### atomd.ui.confirm

Asks you to confirm (API 1.1). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { title: string; message?: string; confirmLabel?: string; danger?: boolean }
Result: boolean
```

### atomd.ui.pick

Shows a list to pick from (API 1.1). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { title?: string; placeholder?: string; items: PickItem[] }
Result: string | null
```

### atomd.ui.status

Shows a status bar item (API 1.1). Use post. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id?: string; text?: string | null; tooltip?: string; icon?: string }
Result: none
```

### atomd.ui.block

Draws code blocks and file embeds in notes (API 1.2). Use post. Grant via contributes.embeds or capabilities.host.

```ts
Data: { key: string; spec: UiSpec }
Result: none
```

### atomd.ui.toolbar

Updates its toolbar buttons (API 1.3). Use post. Grant via contributes.toolbarItems or capabilities.host.

```ts
Data: { item: string; icon?: string; title?: string; active?: boolean; disabled?: boolean; hidden?: boolean; open?: boolean }
Result: none
```

### atomd.ui.modal

Shows dialogs of its own (API 1.18). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string; title: string; spec?: UiSpec; view?: string; data?: unknown; size?: "small" | "medium" | "large" | "full"; width?: number; height?: number; buttons?: { id: string; label: string; variant?: "primary" | "danger" }[] }
Result: { button: string | null; values: Record<string, unknown>; state?: Record<string, unknown>; value?: unknown } | null
```

### atomd.ui.setMenu

Fills its submenus (API 1.18). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { submenu: string; items: MenuItem[] | null }
Result: null
```

### atomd.ui.closeModal

Closes its dialogs (API 1.18). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string; button?: string; value?: unknown }
Result: null
```

### atomd.ui.decorateFiles

Marks files in the sidebar (API 1.23). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { set?: string; files: Record<string, { icon?: string; glyph?: string; color?: "primary" | "destructive" | "success" | "link" | "marker" | "muted-foreground"; badge?: string; tooltip?: string }> | null }
Result: null
```

### atomd.ui.menu

Shows menus of its own (API 1.38). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { items: ({ id: string; label: string; icon?: string; checked?: boolean; disabled?: boolean; danger?: boolean } | { separator: true })[]; at?: { x: number; y: number } }
Result: string | null
```

### atomd.ui.fileMenu

Shows atomd's menus of your files (API 1.43). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; inside?: boolean; at?: { x: number; y: number } }
Result: null
```

### atomd.ui.check

Checks UI specs (API 1.55). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { spec?: UiSpec | string; path?: string }
Result: { problems: string[]; layout: string[] }
```

### atomd.ui.catalog

Checks UI specs (API 1.55). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: {}
Result: { prompt: string }
```

### atomd.ui.setLook

Changes the window's look for the moment (API 1.62). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { set?: string; tokens: Record<string, LookValue | { light: LookValue; dark: LookValue }> | null }
Result: null
```

### atomd.ui.setBlockState

Draws code blocks and file embeds in notes (API 1.64). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { key: string; state: unknown }
Result: null
```

### atomd.ui.math

Draws the formulas in notes (API 1.67). Use post. Grant via name or matching pattern in capabilities.host.

```ts
Data: { key: string; src: string; width: number; height: number; baseline?: number } | { key: string; error: string }
Result: none
```
