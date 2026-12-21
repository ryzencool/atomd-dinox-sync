# atomd.recording

### atomd.recording.listSources

Records audio (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: RecordSource[]
```

### atomd.recording.start

Records audio (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { source?: RecordSource; model?: string; lang?: string; maxMs?: number }
Result: { session: number; model: string; source: RecordSource }
```

### atomd.recording.pause

Records audio (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```

### atomd.recording.resume

Records audio (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```

### atomd.recording.stop

Records audio (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number; to?: string }
Result: Recorded
```

### atomd.recording.cancel

Records audio (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```
