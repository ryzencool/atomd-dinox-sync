# Plugins calling plugins

A plugin may offer methods and topics to other plugins, and use other
plugins'. The callee says what it offers, and what that takes:

```json
"contributes": {
  "api": [
    { "method": "createTask", "requires": ["atomd.vault.create"], "description": "Adds a task note" },
    { "method": "count", "requires": [] },
    { "method": "export", "requires": ["atomd.vault.read"], "callers": ["tasks-sync"] }
  ],
  "events": [{ "topic": "taskDone", "requires": ["atomd.vault.read"] }]
}
```

The caller declares the methods and topics it uses in its manifest's
`grants`, which atomd copies into `nsh.json`:

```json
{
  "grants": {
    "host": [
      "atomd.plugins.call:tasks-core:createTask",
      "atomd.plugins.call:tasks-core:count",
      "atomd.plugins.listen:tasks-core:taskDone"
    ]
  }
}
```

Each entry must be exact and at most 128 characters. The target must be another
plugin's id. A method or topic starts with an ASCII letter, has at most 64
characters, and can contain ASCII letters, digits, `_`, `-`, `.` and `:`.
NSH rejects consecutive dots. Wildcards such as `atomd.*` grant no call or
listen permissions. Move any `plugins` field from `manifest.json` to these host
entries. atomd rejects manifests that still declare the field.

```ts
// The callee: answer its calls.
host.on("atomd.plugins.request", async ({ seq, caller, method, args }) => {
  try {
    host.post("atomd.plugins.request", { seq, result: await methods[method](args, caller) });
  } catch (e) {
    host.post("atomd.plugins.request", { seq, error: String(e?.message ?? e) });
  }
});
host.call("atomd.plugins.emit", { topic: "taskDone", data: { path } });

// The caller.
const task = await host.call("atomd.plugins.call", { plugin: "tasks-core", method: "createTask", args: { title } });
host.on("atomd.plugins.emitted", ({ plugin, topic, data }) => { /* … */ });
```

`"atomd"` wraps these as `plugins.expose`, `plugins.call`, `plugins.emit`
and `plugins.on`.

- Settings shows these grants as “Calls plugin” and “Hears plugin” with the
  target and its methods or topics. A new method or topic in an update
  requires approval, including when the user already approved `atomd.*`.
- **No plugin gets through another what it was not allowed.** Every method
  and topic must say `requires`: the host API names it uses for its caller
  (`[]` when none; a manifest without it is skipped). atomd passes a call
  only when the caller was allowed all of them, and a topic only to
  listeners that were. `callers` (`listeners` for a topic) limits who may
  call or hear it at all; the callee also gets `caller` to decide for
  itself. Answers and topics carry what the callee chooses to give: offer
  only what `requires` covers.
- **A callee that waits to be used starts** (`onCall`): calling it is
  using it. Topics go only to plugins that run.
- **Limits.** `args`, an answer and a topic's `data` are at most 1 MB as
  JSON. A call waits 30 s for its answer (`timeout` in ms, up to 120 s),
  then rejects; so does one whose callee stops or is turned off. A plugin
  may wait on 64 calls at once, and calls nest 4 deep (a callee calling
  another…). A plugin calls only methods it declared, of plugins that are
  installed and on; what is not rejects with the reason.
- atomd reads caller grants from the signed NSH header. For development folders
  it reads `capabilities.json` from the build. The signed manifest still supplies
  contributions and their grants, including `contributes.api`,
  `contributes.events` and URI actions.
- Nesting counts the calls still waiting: a callee that answers first and
  calls afterwards starts a new chain. A plugin may not call itself.
- `atomd.plugins.list` says which of the declared plugins are installed
  and on, and which of their methods and topics this one may use: check it
  before offering what depends on them.
