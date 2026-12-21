# Agents

A plugin answers chats (`docs/chat.md`, 11) with agents: declared under
`contributes` (at most 4, an `id` of `a-z`, `0-9` and `-`), or registered
while running (`atomd.chat.registerAgent`, e.g. one an entry of its settings).
Offering agents grants the `atomd.agent.*` calls; a plugin
that only registers them declares `"host": ["atomd.agent.*"]`.

```json
"contributes": { "agents": [{ "id": "claude", "title": "Claude", "icon": "icons/claude.svg" }] }
```

`icon` is the agent's mark in the chat's agent picker: an icon name atomd
knows (`sparkles`, drawn from the icon pack chosen), or an `.svg` file of
the package, drawn in the text's color (`fill="currentColor"`). None, a
sparkle. `atomd.chat.registerAgent` takes the same.

atomd owns the chat: its `.chat` file, its page, the context sent along and
the writes. The plugin runs the agent's loop. The protocol follows the
shape of ACP v2: what the agent says is bound to the chat, not to a turn,
and arrives as upserts keyed by the agent's own ids, so a replay writes no
message twice.

```ts
host.on("atomd.chat.prompt", async ({ chat, messageId, content, state }) => {
  const up = (...updates) => host.call("atomd.chat.update", { chat, updates });
  await up({ type: "state", state: "running" });
  for await (const piece of model.stream(content)) {
    await up({ type: "message", id: piece.messageId, append: { text: piece.text } });
  }
  await up({ type: "state", state: "idle", stopReason: "end_turn" });
});
```

The calls and events are listed with the others (Host API, Events).

- The user's message is written at once. A message the agent changes is
  written every 2 seconds (the same message, `partial`) and complete once
  the agent reports `idle`; `stopReason` `cancelled` or `error` keeps it
  interrupted. Values of the enabled plugins' `secret` settings are written
  as `«redacted»`.
- A tool call lives in the agent's message it came with; its output is a
  `tool` message after it. The next words go in a new message.
- A plugin speaks only of the chats it was sent, 32 open at most. A plugin
  that stops ends their work with an error and loses its registered agents.
