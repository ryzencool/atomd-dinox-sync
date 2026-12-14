# atomd.db

### atomd.db.exec

Keeps databases of its own (API 1.38). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { sql: string; params?: unknown[]; db?: string }
Result: { changes: number; lastId?: number }
```

### atomd.db.query

Keeps databases of its own (API 1.38). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { sql: string; params?: unknown[]; db?: string; limit?: number }
Result: { columns: string[]; rows: unknown[][]; more: boolean }
```

### atomd.db.batch

Keeps databases of its own (API 1.38). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { sql: string; rows: unknown[][]; db?: string }
Result: { changes: number }
```
