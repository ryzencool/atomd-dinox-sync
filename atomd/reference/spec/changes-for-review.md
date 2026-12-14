# Changes for review

A plugin changes a note and the user decides: the change is written at
once, as any edit is, and waits for review, its words marked, until the
user (or a plugin) accepts it or rejects it, as atomd's agent's do. An AI
that rewrites, a linter that fixes, a translation: one review for all
(API 1.57; atomd's side: `docs/review.md`).

```js
await host.call('atomd.review.propose', {
  path: 'Ideas.md', edits: [{ find: 'teh', replace: 'the' }], reason: 'Spelling',
});
const { version, changes } = await host.call('atomd.review.list', { path: 'Ideas.md' });
host.on('atomd.review.changed', ({ path, pending, accepted, rejected }) => { /* … */ });
await host.call('atomd.review.settle', { path: 'Ideas.md', accept: true, ids: [changes[0].id] });
```

- `propose` writes as `vault.write` and `vault.edit` do (`text` or `edits`, `ifHash`),
  the note open or not; a note open with edits not saved yet is saved
  first. Its changes are only the words that differ, one per place; over
  a change still waiting they make one, which rejected gives back what
  was there before both.
- `{path, before}` claims a change someone else wrote (an agent with its
  own file tools): what changed the note since it was `before` waits for
  review as if proposed.
- `source` is who proposed each change: `plugin:<id>`, or `agent:<chat>`
  for atomd's agent. `reason` (500 characters at most) shows with it.
- Rejecting puts the old text back as an edit the user can undo. The user
  does it in the note (the change at the caret: `mod+enter` accepts,
  `mod+backspace` rejects; and the commands *Accept all changes*, *Next
  change*…), or a plugin with `settle`.
- The review stays while the note is closed, on this device; a note
  moved takes it along. A file changed meanwhile by something else drops
  it.
- Not yet: the text a change removed shows only in a card a plugin puts
  in a margin (`list` gives `old` and the range): a widget in the text
  waits on NSH (longbridge/nsh#2557).
