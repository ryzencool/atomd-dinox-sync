# atomd.voice

### atomd.voice.models

Sees your speech models (API 1.45). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: VoiceModel[]
```

### atomd.voice.transcribe

Turns audio into text with your AI providers (API 1.45). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from?: string; path?: string; model?: string; lang?: string; timestamps?: boolean; prompt?: string }
Result: Transcript
```

### atomd.voice.speak

Reads text aloud with your AI providers (API 1.45). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { text: string; model?: string; voice?: string; rate?: number; format?: "mp3" | "wav" | "opus" | "aac" | "flac"; to?: string }
Result: { id: number } | { path: string; size: number }
```

### atomd.voice.stop

Reads text aloud with your AI providers (API 1.45). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: number }
Result: null
```

### atomd.voice.listen.start

Listens through your microphone (API 1.45). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { model?: string; lang?: string; partial?: boolean; maxMs?: number }
Result: { session: number; model: string }
```

### atomd.voice.listen.stop

Listens through your microphone (API 1.45). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: Transcript
```

### atomd.voice.listen.cancel

Listens through your microphone (API 1.45). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```

### atomd.voice.record.sources

Records audio (API 1.48). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: RecordSource[]
```

### atomd.voice.record.start

Records audio (API 1.48). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { source?: RecordSource; model?: string; lang?: string; maxMs?: number }
Result: { session: number; model: string; source: RecordSource }
```

### atomd.voice.record.pause

Records audio (API 1.48). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```

### atomd.voice.record.resume

Records audio (API 1.48). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```

### atomd.voice.record.stop

Records audio (API 1.48). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number; to?: string }
Result: Recorded
```

### atomd.voice.record.cancel

Records audio (API 1.48). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```
