# Dialogs

A dialog waits for the user, longer than NSH's 30 s call timeout, which
the plugin sets and atomd can't extend: call them with `{timeout: 0}`
(no timeout), else the call rejects after 30 s while the dialog stays.

```ts
const name = await host.call("atomd.dialog.prompt", { title: "Name it" }, { timeout: 0 });
```

One dialog shows at a time, over everything; the others wait in turn.
Escape or a click outside cancels. When the plugin stops (turned off,
Reload, an error) its dialogs close and their calls answer as cancelled
(`false` for a confirm, `null` for a prompt or a pick). The answer is sent
before its engine stops, but a stopping plugin's JavaScript is stopped
right after, so it can't count on running code once it is answered.
