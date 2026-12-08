# Dinox Import

Imports your [Dinox](https://dinox.info) notes into an atomd vault and keeps them up to date. [简体中文](README.zh-CN.md)

1. In Dinox, open **Settings → Sync settings → API Token** and copy the token.
2. In atomd, open **Settings → Plugins → Dinox Import → Options** and paste it into **Dinox API token** (kept on this device only).
3. Run **Import from Dinox** from quick search, or press **Import from Dinox** on the options page.

The first run imports every note; later runs pull only what changed since the last one (the time is kept with the vault, so another device that syncs it continues from there). **Re-import everything from Dinox** checks every note again and offers to move notes deleted in Dinox to the trash.

## What a note becomes

- `<Folder>/<card box path>/<title>.md` (box folders can be turned off; the folder defaults to `Dinox`).
- Front matter: `title`, `dinox_id`, `tags`, `dinox_boxes`, `created`, `updated`, `dinox_type` (for clips), `dinox_parent` and `parent: "[[…]]"` for child cards, `dinox_audio` for recordings.
- Images and recordings are saved in the note's attachment folder (`<Note>.assets/`) unless **Download images and recordings** is off.
- A note is found by `dinox_id` (or `noteId`, as Dinox's Obsidian plugin writes it) wherever it was moved. It is rewritten when it changes in Dinox; add `ignore_sync: true` to its front matter to keep your own version.

The plugin reads from Dinox's OpenAPI (`aisdk.chatgo.pro/api/openapi/notes/sync`) and never writes to Dinox.

## Develop

~~~sh
atomd plugin check --fix --json
atomd plugin test
atomd plugin build --out ./dist
~~~
