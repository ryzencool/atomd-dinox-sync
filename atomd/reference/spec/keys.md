# Keys

`contributes.keybindings` (API 1.46) gives its commands default keys. One
keymap holds atomd's keys, the running plugins' and the user's
(`docs/keymap.md`); the user changes any of them in Settings → Hotkeys.

```json
"keybindings": [
  { "key": "mod+shift+k", "command": "codex.ask" },
  { "key": "tab", "command": "indent", "context": "editor" },
  { "key": "alt+shift+up", "command": "move-up", "context": "editor" }
]
```

- `key`: one keystroke, `mod+shift+k` (`mod` is Command on Apple's
  platforms, Control elsewhere; keys as the US layout names them).
- `command`: one of its commands' id.
- `context`: `app` (default), anywhere in the window unless the focused
  control uses the key (a text field its editing keys); it needs `mod`,
  `ctrl` or `alt`, or to be a function key. `editor`, in the note editor:
  an outliner's Tab and Shift-Tab, a table's Enter. It may be a key
  without a modifier, the editor's own (Tab, Enter, Backspace, arrows),
  but never one that types a character (a character or Space needs `mod`
  or `ctrl`; Option with a letter types one on a Mac).
- A key binds while the plugin runs; one that is on but doesn't run
  (waiting for permissions, failed) has none. Where two rules of one key
  meet, the user's win, then atomd's, then an earlier plugin's (by id).
  An `editor` key doesn't meet an `app` one: it narrows it in the editor.
  A key that is taken, isn't one, the system keeps (quit…) or the editor
  keeps for its editing (`mod+a`, `mod+c`, `mod+enter`…) binds nothing,
  and the plugin's row in Settings says why ("Hotkey mod+n of “…” is
  ignored: taken by “New note”").
- An `app` key runs the command as quick open does. An `editor` key is the
  plugin's while the command's `when` holds where the cursor is (above,
  Command conditions: `inList`, `listDepth`, `atLineStart`…): the editor
  does nothing with it and the plugin hears `atomd.command` with
  `context.key` and `context.editor {from, to, version}`; else the editor
  does what it always does. atomd decides from data alone, as the key is
  pressed: the plugin's code runs only when the key is its.
- The suggestion lists (`[[`, `#`, `/`, a plugin's) take their keys first
  while they show; an input method composing takes every key.
- What the plugin does then, it does with `atomd.editor.transaction`
  (one undo step). Give it `context.editor.version`: what was typed
  meanwhile moves its positions, and a range whose text is gone rejects
  (`ERR_STALE`) instead of changing the wrong text.

```ts
host.on("atomd.command", async ({ id, context }) => {
  if (id !== "indent" || !context.editor) return;
  const { from, version } = context.editor;
  await transaction(context.path!, [{ from: lineStart(from), text: "  " }], { version });
});
```
