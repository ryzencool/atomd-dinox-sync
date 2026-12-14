# atomd.settings

### atomd.settings.get

Reads its settings (API 1.1). Use call. Grant via contributes.settings or capabilities.host.

```ts
Data: void
Result: Record<string, unknown>
```

### atomd.settings.set

Changes its settings (API 1.1). Use call. Grant via contributes.settings or capabilities.host.

```ts
Data: { key: string; value: unknown }
Result: null
```
