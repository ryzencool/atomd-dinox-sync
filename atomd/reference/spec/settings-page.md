# Settings page

Declare `"settingsView": { "kind": "spec" }` under `contributes` for a page
drawn from a UI spec, or use `{"kind": "app", "entry": "panels/settings/bundle.js"}`
for a TSX panel. The entry follows the panel bundle rules above. The
custom page appears in **Settings → Plugins → Options** beneath any
declarative fields. Open **Options** while the plugin is enabled to mount
it. Closing **Options**, leaving Plugins or closing Settings unmounts it.

A spec page starts its plugin on open if it was waiting. Listen to
`atomd.settings.opened {}`, or use `onSettingsOpened(fn)`, and render with
`atomd.ui.render {view: "settings", content}`. The manifest grants this
call. Supply `content` as for the sidebar, with a `spec`. Controls
send `atomd.view.event` with `view: "settings"`. The plugin hears
`atomd.settings.closed {}` when the page closes, and the rendered content
is cleared until the next open.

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
