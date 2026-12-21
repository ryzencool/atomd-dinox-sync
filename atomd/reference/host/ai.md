# atomd.ai

### atomd.ai.listModels

Chats with your AI models (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { kind?: "chat" | "embed" } | void
Result: AiModel[] | EmbedModel[]
```

### atomd.ai.chat

Chats with your AI models (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { messages: ChatMessage[]; model?: string; maxTokens?: number; temperature?: number; json?: boolean; stream?: boolean }
Result: ChatReply | { id: number }
```

### atomd.ai.cancel

Chats with your AI models (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: number }
Result: null
```

### atomd.ai.embed

Turns text into vectors with your AI models (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { input: string | string[]; model?: string; dimensions?: number }
Result: Embedded
```
