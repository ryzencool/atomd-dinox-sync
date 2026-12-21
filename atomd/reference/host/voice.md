# atomd.voice

### atomd.voice.listModels

Sees your speech models (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: VoiceModel[]
```

### atomd.voice.transcribe

Turns audio into text with your AI providers (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from?: string; path?: string; model?: string; lang?: string; timestamps?: boolean; prompt?: string }
Result: Transcript
```

### atomd.voice.speak

Reads text aloud with your AI providers (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { text: string; model?: string; voice?: string; rate?: number; format?: "mp3" | "wav" | "opus" | "aac" | "flac"; to?: string }
Result: { id: number } | { path: string; size: number }
```

### atomd.voice.stopSpeaking

Reads text aloud with your AI providers (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: number }
Result: null
```

### atomd.voice.startListening

Listens through your microphone (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { model?: string; lang?: string; partial?: boolean; maxMs?: number }
Result: { session: number; model: string }
```

### atomd.voice.stopListening

Listens through your microphone (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: Transcript
```

### atomd.voice.cancelListening

Listens through your microphone (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { session: number }
Result: null
```
