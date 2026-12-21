# atomd.agent

### atomd.agent.hook

Adds tools and steps to atomd's agent (API 2.0). Use call or post. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { seq: number; result?: unknown; error?: string | null }
Result: null
```

### atomd.agent.updateTool

Adds tools and steps to atomd's agent (API 2.0). Use call or post. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { seq: number; partial: AgentToolResult }
Result: null
```

### atomd.agent.send

Sends messages in chats with atomd's agent (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { chat: string; text: string; deliverAs?: "steer" | "followUp" }
Result: null
```

### atomd.agent.listTools

Sees and sets the tools of atomd's agent (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { chat: string }
Result: { all: AgentToolInfo[]; active: string[] }
```

### atomd.agent.setActiveTools

Sees and sets the tools of atomd's agent (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { chat: string; tools: string[] }
Result: null
```

### atomd.agent.appendEntry

Adds tools and steps to atomd's agent (API 2.0). Use call. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { chat: string; customType: string; data?: unknown }
Result: null
```

### atomd.agent.listEntries

Adds tools and steps to atomd's agent (API 2.0). Use call. Grant via manifest contributes.agentTools, agentHooks, agentCommands, agentProviders or mentions.

```ts
Data: { chat: string; customType?: string }
Result: AgentEntry[]
```

### atomd.agent.listModels

Sees and sets the model of atomd's agent (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { chat?: string } | void
Result: { all: AgentModelInfo[]; current: string | null }
```

### atomd.agent.setModel

Sees and sets the model of atomd's agent (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { model: string | null; chat?: string }
Result: null
```
