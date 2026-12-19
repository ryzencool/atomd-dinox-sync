# atomd.editor

### atomd.editor.read

Reads the open note (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: OpenDocument | null
```

### atomd.editor.insert

Inserts text at the cursor (API 1.1). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; text: string }
Result: null
```

### atomd.editor.replaceSelection

Replaces the selected text (API 1.2). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; text: string }
Result: null
```

### atomd.editor.selection

Reads the selection (API 1.3). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: Selection
```

### atomd.editor.exec

Runs editor commands (API 1.3). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; command: string; args?: unknown }
Result: boolean
```

### atomd.editor.replaceRange

Replaces text in the open note (API 1.3). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; from: number; to: number; text: string }
Result: null
```

### atomd.editor.setSelection

Moves the cursor (API 1.6). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; from: number; to?: number; scroll?: boolean; focus?: boolean }
Result: { from: number; to: number }
```

### atomd.editor.textblocks

Reads your open notes (API 1.16). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: { version: number; blocks: { from: number; type: string; text: string }[] }
```

### atomd.editor.setMargin

Shows cards beside your open notes (API 1.40). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; margin: string; version: number; cards: MarginCard[] }
Result: null
```

### atomd.editor.decorate

Marks text in your open notes (API 1.16). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; set?: string; version: number; marks: EditorMark[] }
Result: null
```

### atomd.editor.transaction

Edits the open note (API 1.24). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; version?: number; changes: { from: number; to?: number; text?: string }[]; selection?: { from: number; to?: number } }
Result: { version: number }
```

### atomd.editor.paste

Takes what you paste into notes (API 1.24). Use call. Grant via exact name in capabilities.host.

```ts
Data: { seq: number; text?: string | null; handled?: boolean }
Result: null
```

### atomd.editor.willSave

Edits notes as you save them (API 1.24). Use call. Grant via contributes.willSave or capabilities.host.

```ts
Data: { seq: number }
Result: null
```

### atomd.editor.setHeader

Dresses notes above their titles (API 1.62). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; header: NoteHeader | null }
Result: null
```

### atomd.editor.visibleRange

Sees which part of the open note shows (API 1.70). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: { from: number; to: number } | null
```
