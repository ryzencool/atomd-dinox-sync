# atomd.vault

### atomd.vault.read

Reads any file (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; encoding?: "utf8" | "base64" }
Result: FileContent
```

### atomd.vault.create

Creates files (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string } & FileBody
Result: { path: string; size: number; hash: string }
```

### atomd.vault.write

Writes any file (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; ifHash?: string } & FileBody
Result: { path: string; size: number; hash: string }
```

### atomd.vault.edit

Edits any file (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; edits: Edit[]; ifHash?: string }
Result: { path: string; size: number; hash: string }
```

### atomd.vault.rename

Renames files and folders (API 1.26). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from: string; to: string }
Result: { path: string; updated: string[] | number }
```

### atomd.vault.metadata

Reads note properties, links and tags (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: Metadata | null
```

### atomd.vault.delete

Deletes notes (API 1.2). Use call. Grant via exact name in capabilities.host.

```ts
Data: { path: string }
Result: null
```

### atomd.vault.links

Reads the vault's link graph (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from?: string; to?: string; limit?: number; cursor?: string }
Result: LinksPage
```

### atomd.vault.resolve

Finds where links lead (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from: string; links: string[] }
Result: { links: ResolvedLink[]; ready: boolean }
```

### atomd.vault.stat

Reads file sizes and dates (API 1.9). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: FileStat | null
```

### atomd.vault.files

Lists all files (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: FilesQuery
Result: Page<FileRow>
```

### atomd.vault.tasks

Reads note properties, links and tags (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: TasksQuery
Result: Page<TaskRow>
```

### atomd.vault.status

Lists all files (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: { ready: boolean; files: number; markdown: number }
```

### atomd.vault.tags

Counts the vault's tags (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { prefix?: string } | void
Result: { tag: string; count: number }[]
```

### atomd.vault.setFrontmatter

Changes note properties (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; set?: Record<string, unknown>; remove?: string[] }
Result: null
```

### atomd.vault.createFolder

Creates folders (API 1.23). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: { path: string }
```

### atomd.vault.copy

Copies files (API 1.23). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from: string; to: string }
Result: { path: string; size: number }
```

### atomd.vault.setTask

Edits a task in a note (API 1.60). Use call. Grant via exact name in capabilities.host.

```ts
Data: SetTask
Result: null
```

### atomd.vault.search

Searches the text of your notes (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { query: string; limit?: number; snippets?: boolean }
Result: { hits: { path: string; title: string; score: number; snippet?: { text: string; marks: [number, number][] } }[]; ready: boolean; enabled: boolean }
```

### atomd.vault.attach

Adds attachments to notes (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { to: string; name: string; data?: string; from?: string; mime?: string }
Result: { path: string; link: string; markdown: string }
```

### atomd.vault.periodic

Finds and makes daily and periodic notes (API 1.63). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { period?: "day" | "week" | "month" | "quarter" | "year"; date?: string; create?: boolean }
Result: { path: string; exists: boolean; created: boolean } | null
```

### atomd.vault.rows

Reads the data tables you bind to its blocks (API 1.64). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: RowsQuery
Result: TableRows
```

### atomd.vault.addRow

Changes the data tables you bind to its blocks (API 1.64). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; values?: Record<string, unknown>; before?: string | null }
Result: { id: string; note?: string }
```

### atomd.vault.updateRow

Changes the data tables you bind to its blocks (API 1.64). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; row: string; values: Record<string, unknown> }
Result: null
```

### atomd.vault.deleteRow

Changes the data tables you bind to its blocks (API 1.64). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; row: string }
Result: null
```

### atomd.vault.moveRow

Changes the data tables you bind to its blocks (API 1.64). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; row: string; before?: string | null }
Result: null
```

### atomd.vault.setSection

Writes under a heading of a note (API 1.64). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; heading: string; text: string; level?: number; create?: boolean }
Result: null
```

### atomd.vault.relink

Changes where links to a file lead in notes (API 1.67). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; from: string; to: string }
Result: { path: string; count: number; hash: string }
```
