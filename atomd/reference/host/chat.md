# atomd.chat

### atomd.chat.update

Answers chats (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { chat: string; updates: AgentUpdate[] }
Result: null
```

### atomd.chat.ask

Asks you in chats (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { chat: string; title: string; description?: string; subject?: unknown; options: { id: string; name: string; kind: "allow_once" | "allow_always" | "reject_once" | "reject_always" }[] }
Result: { outcome: "selected"; optionId: string } | { outcome: "cancelled" }
```

### atomd.chat.setState

Answers chats (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { chat: string; state: unknown }
Result: null
```

### atomd.chat.registerAgent

Offers agents (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string; title: string; icon?: string }
Result: null
```

### atomd.chat.unregisterAgent

Offers agents (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string }
Result: null
```
