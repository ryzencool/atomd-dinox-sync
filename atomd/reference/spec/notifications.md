# Notifications

`atomd.notifications.show {id, title, body?, silent?}` shows a
system notification now, answering `{shown}`: the user is asked to allow
atomd's notifications the first time; `shown: false` when they didn't, or
the system shows none. The same `id` replaces one still showing;
`atomd.notifications.close {id}` removes it. Pressing it brings atomd up
and the plugin hears `atomd.notifications.pressed {id}`, in its vault's
window when it is open. `toast.show` stays atomd's own notice in the
window.
