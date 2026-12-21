# atomd.dialog

### atomd.dialog.prompt

Asks you for text (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { title: string; placeholder?: string; value?: string; multiline?: boolean; confirmLabel?: string }
Result: string | null
```

### atomd.dialog.confirm

Asks you to confirm (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { title: string; message?: string; confirmLabel?: string; danger?: boolean }
Result: boolean
```

### atomd.dialog.pick

Shows a list to pick from (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { title?: string; placeholder?: string; items: PickItem[] }
Result: string | null
```

### atomd.dialog.show

Shows dialogs of its own (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string; title: string; spec?: UiSpec; view?: string; data?: unknown; size?: "small" | "medium" | "large" | "full"; width?: number; height?: number; buttons?: { id: string; label: string; variant?: "primary" | "danger" }[] }
Result: { button: string | null; values: Record<string, unknown>; state?: Record<string, unknown>; value?: unknown } | null
```

### atomd.dialog.close

Closes its dialogs (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string; button?: string; value?: unknown }
Result: null
```
