# Status bar

`atomd.ui.status` puts a plugin's items (up to 4, by `id`, API 1.23) in a
bar along the bottom of the note (shown only while some plugin has an
item), with their icons and the tooltips on hover. They go when the plugin
stops. Pressing one sends `atomd.view.event` with `view: "status"` and
`id` the item's (`"status"` for the item without one).
