# atomd.db

### atomd.db.exec

Keeps databases of its own (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { sql: string; params?: unknown[]; db?: string; scope?: "device" | "vault" }
Result: { changes: number; lastId?: number }
```

### atomd.db.query

Keeps databases of its own (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { sql: string; params?: unknown[]; db?: string; scope?: "device" | "vault"; limit?: number }
Result: { columns: string[]; rows: unknown[][]; more: boolean }
```

### atomd.db.batch

Keeps databases of its own (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { sql: string; rows: unknown[][]; db?: string; scope?: "device" | "vault" }
Result: { changes: number }
```
