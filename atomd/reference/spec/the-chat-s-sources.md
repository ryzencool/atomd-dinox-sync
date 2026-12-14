# The chat's `@` sources

A plugin adds what the user may pick after `@` in any chat's composer,
whichever agent answers: cards, web clips, a calendar's days (API 1.58).
atomd's own sources are open tabs, notes and folders; `/` keeps the
commands and skills; `+` attaches files.

```json
"contributes": { "mentions": [{ "id": "cards", "title": "Cards", "icon": "book-open" }] }
```

```ts
import { onMention } from "./atomd";

onMention("cards", {
  // What is typed after `@` ("" at first): 20 items at most.
  search: async (query) => (await findCards(query)).map((c) => ({ id: c.id, label: c.title, detail: c.deck })),
  // When the message goes: what the agent reads of it.
  resolve: async (id) => {
    const c = await card(id);
    return { title: c.title, text: c.body, uri: c.url };
  },
});
```

- A source has an `id` (`a-z`, `0-9`, `-`, 32 at most), a `title` shown
  beside its items, an `icon`; 4 a plugin. Declaring one grants
  `atomd.agent.hookReply`, as for the agent's hooks.
- They come as `atomd.agent.hook`: `mention_search {source, query}`, once
  typing rests (120 ms), answered in 2 s, its items after atomd's own;
  `mention_resolve {source, id}` when the message is sent, answered in 10 s
  (an item not answered is left out, and the user told).
- A picked item is a chip until the message goes. It is kept in the
  message as a `mention` block (`docs/chat.md`, 3.2) and sent as context
  `{kind: "mention", source: "<plugin>/<id>", id, title, text, uri?,
  truncated, hash}`; `text` is cut to 64 KB.
