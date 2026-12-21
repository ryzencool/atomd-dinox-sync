# Plugins on every device

The plugins installed from the registry, and which of them are on, are the
vault's: its shared setting `communityPlugins` (`{"<id>": true}` on,
`false` off) lists them, and every device that follows it does the same
(`crates/atomd-plugin-host/src/plugins/roster.rs`).

The list and the device's plugins are merged three ways, over what both
were at the device's last merge, at start, as sync brings another device's
list, and as plugins are installed, turned on or off and removed here:

- Changed on this device since (installed, switched, removed, in this
  vault's window or another's): the list takes the change.
- Changed in the list since (another device did it): a plugin missing here is
  installed from the registry, then turned on if the list has it on; one
  installed here is turned on or off, or removed (its data stays).
- The first merge of a vault on a device adds the two up: the list's plugins
  are installed, the device's join the list; a plugin in both takes the
  list's switch.
- One the registry doesn't have, or not for this platform (`platforms`), is
  left out here and stays on the list; so is one whose install failed, until
  atomd starts again. One that won't turn on here isn't taken for this device
  turning it off.
- A plugin in a folder of its own (Developer mode, the vault's
  `.atomd/plugins`) is never listed, and never replaced by the registry's.
- A device keeps its own plugins with Sync → Sync plugins off (the key goes in
  its `notSynced`), or with Sync settings off.

The plugins' files are never synced: each device downloads its own, checked
as any install.
