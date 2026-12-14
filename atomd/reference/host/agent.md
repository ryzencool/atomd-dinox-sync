# atomd.agent

### atomd.agent.update

Answers chats (API 1.33). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { chat: string; updates: AgentUpdate[] }
Result: null
```

### atomd.agent.ask

Asks you in chats (API 1.33). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { chat: string; title: string; description?: string; subject?: unknown; options: { id: string; name: string; kind: "allow_once" | "allow_always" | "reject_once" | "reject_always" }[] }
Result: { outcome: "selected"; optionId: string } | { outcome: "cancelled" }
```

### atomd.agent.setState

Answers chats (API 1.33). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { chat: string; state: unknown }
Result: null
```

### atomd.agent.register

Offers agents (API 1.33). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string; title: string; icon?: string }
Result: null
```

### atomd.agent.unregister

Offers agents (API 1.33). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string }
Result: null
```

### atomd.agent.hookReply

Adds tools and steps to atomd's agent (API 1.56). Use call or post. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { id: number; result?: unknown; error?: string | null }
Result: null
```

### atomd.agent.toolUpdate

Adds tools and steps to atomd's agent (API 1.56). Use call or post. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { id: number; partial: AgentToolResult }
Result: null
```

### atomd.agent.send

Sends messages in chats with atomd's agent (API 1.56). Use call. Grant via exact name in capabilities.host.

```ts
Data: { chat: string; text: string; deliverAs?: "steer" | "followUp" }
Result: null
```

### atomd.agent.tools

Sees and sets the tools of atomd's agent (API 1.56). Use call. Grant via exact name in capabilities.host.

```ts
Data: { chat: string }
Result: { all: AgentToolInfo[]; active: string[] }
```

### atomd.agent.setActiveTools

Sees and sets the tools of atomd's agent (API 1.56). Use call. Grant via exact name in capabilities.host.

```ts
Data: { chat: string; tools: string[] }
Result: null
```

### atomd.agent.appendEntry

Adds tools and steps to atomd's agent (API 1.56). Use call. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { chat: string; customType: string; data?: unknown }
Result: null
```

### atomd.agent.entries

Adds tools and steps to atomd's agent (API 1.56). Use call. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { chat: string; customType?: string }
Result: AgentEntry[]
```

### atomd.agent.models

Sees and sets the model of atomd's agent (API 1.56). Use call. Grant via exact name in capabilities.host.

```ts
Data: void
Result: { all: AgentModelInfo[]; current: string | null }
```

### atomd.agent.setModel

Sees and sets the model of atomd's agent (API 1.56). Use call. Grant via exact name in capabilities.host.

```ts
Data: { model: string | null }
Result: null
```
