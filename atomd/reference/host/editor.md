# atomd.editor

### atomd.editor.read

Reads the open note (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: OpenDocument | null
```

### atomd.editor.insert

Inserts text at the cursor (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; text: string }
Result: null
```

### atomd.editor.replaceSelection

Replaces the selected text (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; text: string }
Result: null
```

### atomd.editor.getSelection

Reads the selection (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: Selection
```

### atomd.editor.runCommand

Runs editor commands (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; command: string; args?: unknown }
Result: boolean
```

### atomd.editor.replaceRange

Replaces text in the open note (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; from: number; to: number; text: string }
Result: null
```

### atomd.editor.setSelection

Moves the cursor (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; from: number; to?: number; scroll?: boolean; focus?: boolean }
Result: { from: number; to: number }
```

### atomd.editor.readTextBlocks

Reads your open notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: { version: number; blocks: { from: number; type: string; text: string }[] }
```

### atomd.editor.setMargin

Shows cards beside your open notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; margin: string; version: number; cards: MarginCard[] }
Result: null
```

### atomd.editor.decorate

Marks text in your open notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; set?: string; version: number; marks: EditorMark[] }
Result: null
```

### atomd.editor.edit

Edits the open note (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; version?: number; changes: { from: number; to?: number; text?: string }[]; selection?: { from: number; to?: number } }
Result: { version: number }
```

### atomd.editor.willPaste

Takes what you paste into notes (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { seq: number; text?: string | null; handled?: boolean }
Result: null
```

### atomd.editor.willSave

Edits notes as you save them (API 2.0). Use call. Grant via contributes.willSave or capabilities.host.

```ts
Data: { seq: number }
Result: null
```

### atomd.editor.setHeader

Dresses notes above their titles (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; header: FileHeader | null }
Result: null
```

### atomd.editor.getVisibleRange

Sees which part of the open note shows (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: { from: number; to: number } | null
```

### atomd.editor.scrollTo

Scrolls the open note (API 2.2). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; pos: number; align?: "start" | "center" }
Result: null
```
