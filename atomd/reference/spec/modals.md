# Modals

`atomd.ui.modal {id, title, spec?, width?, buttons?}` (API 1.18) shows a
dialog of the plugin's own: `spec` is a UI spec, as a view's (Views), and
`buttons` (at most 4, `{id, label, variant?}`, `variant` `primary` or
`danger`) go along the bottom. It waits in turn with the other dialogs
and answers when it closes: `{button, values}` when a button is pressed,
`null` when it is dismissed (Escape, a press outside, the plugin
stopping). `values` holds, by element id, the text of its Inputs and the
value of its Toggles, Checkboxes, Selects and Sliders, as the user left
them; `state` (API 1.52) is the spec's state, where bound controls write.
An Input in a modal may have a `value`, its first text.

While it shows, the modal is the plugin's view `modal:<id>`: its
controls send `atomd.view.event` with that `view`, and
`atomd.ui.render {view: "modal:<id>", content: {spec}}` draws its spec
again (an error under a field, a step of a wizard). Text typed stays
across renders. `atomd.ui.closeModal {id, button?}` closes it from the
plugin, answering as if `button` were pressed (dismissed without one).

- `id`: lowercase letters, digits and `-`, at most 40; one open (or
  waiting) modal per id per plugin.
- `size` (API 1.35): `small` (400 wide), `medium` (640 by 480),
  `large` (90% of the window each way, at most 1600 wide) or `full` (96%
  by 94%). Elements are 480 wide by default and as tall as they are
  (`small` and `medium` set only their width); a panel is `medium` by
  default.
- `width`, `height`: over `size`, in points (width from 320, height from
  160), or from 0 to 1 a share of the window's (API 1.35; before, `width`
  was 320 to 720 points). A dialog never goes past the window. Elements
  without a `height` scroll past 440 points; with one, they fill it.

#### A panel in a modal

`view` (API 1.35) shows one of its views of `role: "modal"` (a panel,
`kind: "app"`) instead of `spec`: its own TSX, filling the dialog under
its title and over its `buttons`, as large as `size` makes it: an editor
beside a live preview, a picker with its own search. The panel starts
with the modal and stops once it closes. It reads `host.params.modal`
(the modal's id) and `host.params.data` (the call's `data`), and closes
it with `atomd.ui.closeModal {id, button?, value?}` (so the plugin
declares `atomd.ui.closeModal` among its host calls): the modal answers
`{button, values: {}, value}`. A button pressed answers without `value`
(`values` is empty: a panel's fields are its own).

```ts
// manifest: { "id": "diagram", "title": "Diagram", "role": "modal",
//             "kind": "app", "entry": "panels/diagram/bundle.js" }
const r = await host.call("atomd.ui.modal", {
  id: "diagram", title: "Edit diagram", view: "diagram",
  size: "large", data: { code },
}, { timeout: 0 });
if (r?.value) save(r.value.code);

// panels/Diagram.tsx
const code = signal(host.params.data.code);
// … the editor and its preview; then:
host.call("atomd.ui.closeModal", { id: host.params.modal, value: { code: code() } });
```
- Call it with `{timeout: 0}`, as the other dialogs (Dialogs).

```ts
const r = await host.call("atomd.ui.modal", {
  id: "new-task", title: "New task",
  spec: spec([
    { type: "Input", id: "name", props: { placeholder: "Name", autofocus: true } },
    { type: "Toggle", id: "urgent", props: { label: "Urgent", value: false } },
  ]), // `spec` from the sample's atomd.ts
  buttons: [{ id: "cancel", label: "Cancel" }, { id: "create", label: "Create", variant: "primary" }],
}, { timeout: 0 });
if (r?.button === "create") createTask(r.values.name, r.values.urgent);
```
