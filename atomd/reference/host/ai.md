# atomd.ai

### atomd.ai.models

Chats with your AI models (API 1.50). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { kind?: "chat" | "embed" } | void
Result: AiModel[] | EmbedModel[]
```

### atomd.ai.chat

Chats with your AI models (API 1.50). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { messages: ChatMessage[]; model?: string; maxTokens?: number; temperature?: number; json?: boolean; stream?: boolean }
Result: ChatReply | { id: number }
```

### atomd.ai.cancel

Chats with your AI models (API 1.50). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: number }
Result: null
```

### atomd.ai.embed

Turns text into vectors with your AI models (API 1.68). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { input: string | string[]; model?: string; dimensions?: number }
Result: Embedded
```
