# atomd.ui

### atomd.ui.block

Draws code blocks and file embeds in notes (API 2.0). Use post. Grant via contributes.embeds or capabilities.host.

```ts
Data: { key: string; spec: UiSpec }
Result: none
```

### atomd.ui.math

Draws the formulas in notes (API 2.0). Use post. Grant via name or matching pattern in capabilities.host.

```ts
Data: { key: string; src: string; width: number; height: number; baseline?: number } | { key: string; error: string }
Result: none
```
