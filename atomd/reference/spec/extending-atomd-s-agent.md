# Extending atomd's agent

A plugin adds to atomd's own agent (`docs/agent.md`, Extensions) what a pi
extension adds to pi: tools the model may call, steps of the agent's work
it sees or changes, and the chat's `/` commands. Declaring any of
them grants `atomd.agent.hook`, `updateTool`, `appendEntry` and
`entries`.

```json
"contributes": {
  "agentTools": [{
    "name": "weather", "title": "Weather",
    "description": "The weather of a city now. Call it when the user asks about the weather.",
    "parameters": { "type": "object", "properties": { "city": { "type": "string" } }, "required": ["city"] }
  }],
  "agentHooks": ["tool_call", "before_agent_start", "turn_end"],
  "agentCommands": [{ "name": "review", "description": "Reviews the open note" }],
  "agentProviders": [{ "id": "local", "name": "My runtime", "models": [{ "id": "small", "context": 32000 }] }]
}
```

```ts
import { agent } from "atomd";

agent.provideTools({
  weather: async ({ city }, { update }) => {
    update(`Asking for ${city}…`);
    return { content: `Sunny in ${city}` };
  },
});
agent.onHook("tool_call", ({ toolName, input }) =>
  toolName === "edit" && String(input.path).startsWith("Archive/") ? { block: true, reason: "The archive is read-only." } : undefined);
agent.onHook("before_agent_start", ({ systemPrompt }) => ({ systemPrompt: systemPrompt + "\n\nAnswer in French." }));
agent.onProgress("turn_end", ({ turnIndex }, chat) => console.log(chat, turnIndex));
agent.onCommand("review", async (args, { chat }) => { await agent.send(chat, `Review the open note. ${args}`); });
```

- **Tools.** A name is `[a-z][a-z0-9_]*` (64 at most), not one of atomd's
  own (`search`, `read`, `ls`, `find`, `grep`, `backlinks`, `edit`,
  `write`, `mv`, `board`, `bash`, `powershell`, `make_block`,
  `change_block`, `skill`, `task`, `skill_write`, `skill_edit`); 32 a
  plugin. The shells (the desktop only: `bash`; on Windows `powershell`,
  and `bash` with Git Bash) run without asking, as pi's do: a `tool_call`
  hook is the place to refuse them (check both names). `parameters`
  is the JSON Schema of an object: the model's arguments are checked
  against it before the plugin gets them. A tool that `writes` is asked
  about first, as atomd's own changes are (Settings → AI → Agent). What it
  returns the model reads: a string, or `{content, isError?, details?,
  terminate?}`; what it throws is an error the model reads. A tool runs 10
  minutes at most. The same tools are offered to plugins' agents over MCP,
  and those that don't write to helpers (`task`). When two plugins name a
  tool alike, the first one's is offered.
- **Hooks** are pi's events, with pi's names. Those answered (atomd waits
  10 s for each plugin, in order, then goes on without it):
  - `input {text}`: `{action: "transform", text}` changes the words the
    model reads (the chat keeps what was typed), `{action: "handled"}`
    takes the message: the model isn't asked. Only for the message that
    starts a run.
  - `before_agent_start {prompt, systemPrompt}`: `{systemPrompt}` replaces
    the system prompt for the run, `{message}` adds a message after the
    user's (pi's custom message): kept in the chat as `role: "custom"`
    with the plugin's id, and read again on later runs. A string, or
    `{content, display?}` (API 2.1): with `display: true` the chat shows
    it as a line the user opens; otherwise only the model reads it.
  - `context {messages}`: `{messages}` replaces what this request sends
    (not the conversation kept).
  - `tool_call {toolCallId, toolName, input}`: `{block: true, reason?}`
    refuses the call (the model reads `reason`), `{input}` changes its
    arguments (checked again). A plugin that fails or doesn't answer
    refuses the call. It comes before the user is asked.
  - `tool_result {toolCallId, toolName, input, content, isError, details}`:
    `{content?, isError?, details?, ui?, terminate?}` changes what the model
    reads of a call that ran.
  - `session_before_compact {messages, keep, tokensBefore, previousSummary, customInstructions}`:
    before the conversation is summarized (`keep` is the first message
    kept): `{cancel: true}` doesn't summarize now, `{summary}` is the
    summary in place of atomd's. The first plugin that does decides.

  Those told (`atomd.agent.progress`, not waited for): `agent_start`,
  `agent_end {stopReason, error?}`, `turn_start {turnIndex}`,
  `turn_end {turnIndex}`, `message_end {message}`,
  `tool_execution_start {toolCallId, toolName, args}`,
  `tool_execution_end {toolCallId, toolName, result, isError}`,
  `session_compact {summary, tokensBefore, fromPlugin}`,
  `model_select {model, previous, source}` (to the chat whose model it is;
  `chat` empty when a plugin set the model new chats start with).
- **Cards.** A tool's `ui` (a UI spec, as `.ui.json` holds: `{root,
  elements}`; 256 KB at most) is drawn on its card above the text, and
  kept in the chat. Plugins' agents send it in a `tool` update alike.
- **Providers** (pi's `registerProvider`). `agentProviders` (8 a plugin,
  64 models each) lists models atomd's agent may use: they join the
  model picker, `id` `plugin:<plugin>/<provider>/<model>`. A reply is the
  plugin's (`hook: "provider"`, `{provider, model, messages, tools,
  reasoning, maxTokens}`): it reaches whatever service it may, streams
  the pieces with `atomd.agent.updateTool` (`{text}`, `{thinking}`,
  `{toolCall: {id, name}}`, `{toolArgs: {id, json}}`), and answers
  `{content, usage?, stop?}`, or nothing: the reply is then what it
  streamed. `agent.onProvider` from `"atomd"` does this.
- **Commands.** `/name args` typed as a message to atomd's agent goes to the
  plugin (`hook: "command"`, `{name, args}`), not the model; the chat
  shows it working until the plugin answers. 16 a plugin. Typing `/` lists
  them.
- `input` reads messages sent while the agent works too, in order, before
  they join its next turn.
- `atomd.agent.send`, `tools`, `setActiveTools`, `models` and `setModel`
  (pi's `sendUserMessage`, `getAllTools`, `setActiveTools`, `setModel`)
  are granted only by
  their exact names in `capabilities.host`: `atomd.agent.*` doesn't cover
  them.
- Messages are atomd's (`AgentMessage`): `{role, content: [{type: "text" |
  "thinking" | "tool_call" | "tool_result" | "image", …}]}`.
- pi's `registerMcpServer` is the user's: MCP servers are added in
  Settings → AI.
