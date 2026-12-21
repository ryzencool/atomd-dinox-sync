# Settings page

Settings start as fields (`contributes.settings`, above): atomd draws them,
on every platform, with no code. What fields can't say (an explanation, a
status, a Test connection button) goes below them on a custom page:
`"settingsView": { "kind": "spec" }` under `contributes`, drawn with
`settings.render(() => …)` from `"atomd"` in elements. Only a page that is a tool
of its own (a visual editor, a designer) is a TSX panel:
`{"kind": "app", "entry": "panels/settings/bundle.js"}`, following the
panel bundle rules above; keep required keys, switches and recovery
actions in fields, as a panel doesn't show on every platform. The custom
page appears in **Settings → Plugins → Options** beneath any declarative
fields. Open **Options** while the plugin is enabled to mount it. Closing
**Options**, leaving Plugins or closing Settings unmounts it.

A spec page starts its plugin on open if it was waiting. `settings.render()`
draws it on `atomd.settings.opened {}` and stops on `atomd.settings.closed
{}`; underneath, it is `atomd.view.render {view: "settings", content}` with
a `spec` (the manifest grants it), and controls send `atomd.view.action`
with `view: "settings"`. The rendered content is cleared until the next
open.

A TSX page runs in its own panel engine under the same plugin grant.
`host.params.view` is `"settings"` and `leaf` is `null`. The panel engine
stops on close. Platforms with panel support show both kinds of page.
Other platforms show the spec page or an availability message for an app page.

Both engines can read and write declared fields through `atomd.settings.get`
and `atomd.settings.set`. A user edit to a declarative field sends
`atomd.settings.changed` to the background and mounted panels. A write
from a plugin updates the declarative fields, and the caller can use the
returned result to update its own UI. Keep custom values without a field
declaration in `atomd.storage.*` (Plugin data, above).
