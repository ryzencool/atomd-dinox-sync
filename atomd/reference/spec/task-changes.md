# Task changes

A plugin hears tasks whose status changed: a recurring task
done makes its next one, a done task gets its date or moves to an archive,
a task done here is done in another app too. Declare
`contributes.taskChanged: true` and `atomd.vault.queryTasks`.

- The user ticks or unticks a checkbox in a note, or changes a task in
  one of atomd's task lists (Dataview's blocks, a UI spec, the phone's
  widgets), or a plugin sets a task's status with `vault.setTask`. Once the
  change is made, each enabled plugin that declared `taskChanged` and may
  call `atomd.vault.queryTasks` hears `atomd.vault.taskChanged {seq, path, line,
  from, to, text, markdown, by, plugin?}`, one event a task; a plugin
  waiting to be used starts (`vault.onTaskChanged`). The plugin that made the
  change doesn't hear it. Undo, redo and sync don't change tasks this way.
- `line` is the task's 0-based line in the file now; `from` and `to` its
  status before and after (`" "`, `"x"`, `"/"`, any one character; a
  Logseq marker as its status); `text` what follows the checkbox (pass it
  as `vault.setTask`'s `expect`); `markdown` its whole first line, indent and
  marker included. `by` is `editor` (the note's editor), `atomd` (atomd's
  task lists) or `plugin` (with `plugin` its id).
- Nothing waits for it. To change the task or add lines around it, call
  `vault.setTask` with the event's `seq`: in an open note, while nothing
  else changed it since (5 seconds at most), the edit joins the user's
  change, one undo step for both. Otherwise it is a step of its own, or
  written on disk.

```js
import { vault } from "atomd";

// A daily task done: tomorrow's above it, one undo step with the tick.
vault.onTaskChanged(async (e) => {
  if (e.to !== "x" || !e.text.includes("🔁 every day")) return;
  const next = e.markdown.replace("[x]", "[ ]").replace(/ ✅ \S+/, "");
  await vault.setTask({ path: e.path, line: e.line, expect: e.text, seq: e.seq, above: [next] });
});
```
