# atomd.sync

### atomd.sync.request

Keeps your vault's synced data in a storage of its own (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { seq: number; data?: string | null; entries?: { key: string; size: number; modified?: number }[]; size?: number | null; folders?: string[]; error?: { kind: "transient" | "busy" | "unavailable" | "auth" | "quota" | "permanent"; message: string; retryAfter?: number } }
Result: null
```
