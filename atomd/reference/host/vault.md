# atomd.vault

### atomd.vault.read

Reads any file (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; encoding?: "utf8" | "base64" }
Result: FileContent
```

### atomd.vault.create

Creates files (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string } & FileBody
Result: { path: string; size: number; hash: string }
```

### atomd.vault.write

Writes any file (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; ifHash?: string } & FileBody
Result: { path: string; size: number; hash: string }
```

### atomd.vault.batch

Creates and writes many files (API 2.3). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { ops: VaultOp[] }
Result: VaultOpResult[]
```

### atomd.vault.edit

Edits any file (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; edits: Edit[]; ifHash?: string }
Result: { path: string; size: number; hash: string }
```

### atomd.vault.rename

Renames files and folders (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from: string; to: string }
Result: { path: string; updated: string[] | number }
```

### atomd.vault.readMetadata

Reads note properties, links and tags (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: Metadata | null
```

### atomd.vault.delete

Deletes notes (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { path: string }
Result: null
```

### atomd.vault.queryLinks

Reads the vault's link graph (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from?: string; to?: string; limit?: number; cursor?: string }
Result: LinksPage
```

### atomd.vault.resolveLinks

Finds where links lead (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from: string; links: string[] }
Result: { links: ResolvedLink[]; ready: boolean }
```

### atomd.vault.stat

Reads file sizes and dates (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: FileStat | null
```

### atomd.vault.queryFiles

Lists all files (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: FilesQuery
Result: Page<FileRow>
```

### atomd.vault.queryTasks

Reads note properties, links and tags (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: TasksQuery
Result: Page<TaskRow>
```

### atomd.vault.indexStatus

Lists all files (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: { ready: boolean; files: number; markdown: number }
```

### atomd.vault.listTags

Counts the vault's tags (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { prefix?: string } | void
Result: { tag: string; count: number }[]
```

### atomd.vault.setFrontmatter

Changes note properties (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; set?: Record<string, unknown>; remove?: string[] }
Result: null
```

### atomd.vault.createFolder

Creates folders (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string }
Result: { path: string }
```

### atomd.vault.copy

Copies files (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from: string; to: string }
Result: { path: string; size: number }
```

### atomd.vault.setTask

Edits a task in a note (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: SetTask
Result: null
```

### atomd.vault.search

Searches the text of your notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { query: string; limit?: number; snippets?: boolean }
Result: { hits: { path: string; title: string; score: number; snippet?: { text: string; marks: [number, number][] } }[]; ready: boolean; enabled: boolean }
```

### atomd.vault.attach

Adds attachments to notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { to: string; name: string; data?: string; from?: string; mime?: string }
Result: { path: string; link: string; markdown: string }
```

### atomd.vault.periodicFile

Finds and makes daily and periodic notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { period?: "day" | "week" | "month" | "quarter" | "year"; date?: string; create?: boolean }
Result: { path: string; exists: boolean; created: boolean } | null
```

### atomd.vault.queryRows

Reads the data tables you bind to its blocks (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: RowsQuery
Result: TableRows
```

### atomd.vault.addRow

Changes the data tables you bind to its blocks (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; values?: Record<string, unknown>; before?: string | null }
Result: { id: string; file?: string }
```

### atomd.vault.updateRow

Changes the data tables you bind to its blocks (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; row: string; values: Record<string, unknown> }
Result: null
```

### atomd.vault.deleteRow

Changes the data tables you bind to its blocks (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; row: string }
Result: null
```

### atomd.vault.moveRow

Changes the data tables you bind to its blocks (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; table?: string; row: string; before?: string | null }
Result: null
```

### atomd.vault.setSection

Writes under a heading of a note (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; heading: string; text: string; level?: number; create?: boolean }
Result: null
```

### atomd.vault.relink

Changes where links to a file lead in notes (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; from: string; to: string }
Result: { path: string; count: number; hash: string }
```

### atomd.vault.readBlocks

Reads any file (API 2.0). Use call. Grant via atomd.vault.read or name or matching pattern in capabilities.host.

```ts
Data: { path: string; limit?: number; cursor?: string }
Result: FileBlocks
```
