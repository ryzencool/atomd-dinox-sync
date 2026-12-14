# atomd.ai

### atomd.ai.models

Chats with your AI models (API 1.50). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: AiModel[]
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
