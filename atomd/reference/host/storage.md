# atomd.storage

### atomd.storage.get

Keeps data of its own (API 1.21). Use call. Grant via implicit for every plugin.

```ts
Data: { key: string; scope?: StorageScope }
Result: unknown
```

### atomd.storage.set

Keeps data of its own (API 1.21). Use call. Grant via implicit for every plugin.

```ts
Data: { key: string; value: unknown; scope?: StorageScope }
Result: null
```

### atomd.storage.delete

Keeps data of its own (API 1.21). Use call. Grant via implicit for every plugin.

```ts
Data: { key: string; scope?: StorageScope }
Result: null
```

### atomd.storage.list

Keeps data of its own (API 1.21). Use call. Grant via implicit for every plugin.

```ts
Data: { prefix?: string; after?: string; limit?: number; values?: boolean; scope?: StorageScope }
Result: { entries: { key: string; value?: unknown }[]; next: string | null }
```

### atomd.storage.batch

Keeps data of its own (API 1.21). Use call. Grant via implicit for every plugin.

```ts
Data: { ops: ({ op: "set"; key: string; value: unknown } | { op: "delete"; key: string })[]; scope?: StorageScope }
Result: null
```

### atomd.storage.usage

Keeps data of its own (API 1.21). Use call. Grant via implicit for every plugin.

```ts
Data: { scope?: StorageScope }
Result: { bytes: number; limit: number }
```
