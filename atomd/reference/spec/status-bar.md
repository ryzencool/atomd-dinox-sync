# Status bar

`atomd.statusBar.set` puts a plugin's items (up to 4, by `id`) in a
bar along the bottom of the note (shown only while some plugin has an
item), with their icons and the tooltips on hover. They go when the plugin
stops. Pressing one sends `atomd.statusBar.pressed` with `id` the item's
(none for the item set without one); the SDK's `statusBar.onPressed` hears it.
