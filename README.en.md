<p align="center"><img src="icon.png" width="96" alt="Dinox"></p>

# Dinox Sync

Syncs your [Dinox](https://dinoai.chatgo.pro) notes into atomd, and sends notes from atomd back to Dinox. [中文说明](README.md)

- **Incremental**: each sync pulls only the notes changed since the last one.
- **Your edits stay**: a synced note you edited in atomd is never overwritten by Dinox's newer version.
- **Both ways**: send the current note, create it in Dinox, or send a selection.
- Card box folders, syncing only some card boxes, annotations (child cards), daily notes, your own template, downloaded images and recordings, automatic sync.

## Getting started

1. In the Dinox app, open **Settings → Sync settings** and copy your **token**.
2. In atomd, open **Settings → Plugins → Dinox Sync** and paste it.
3. Press **Dinox** in the status bar, or run “Sync Dinox notes now”.

Notes go to the `Dinox Sync` folder. The first sync pulls every note; later ones pull what changed.

## Syncing

| How | What it does |
|---|---|
| **Dinox** in the status bar, “Sync Dinox notes now” | Pulls what changed (bind a key in **Settings → Hotkeys**) |
| “Sync all Dinox notes” | Compares with every note in Dinox: fills gaps and offers to remove notes deleted there |
| **Sync automatically** | Pulls every 30 minutes |

A note deleted in Dinox goes to atomd's trash. Notes a full sync finds gone are listed and moved to the trash only after you confirm. Notes you edited, wrote yourself, or marked `ignore_sync: true` are never removed. A note that fails doesn't stop the others; the next sync tries it again.

## Folders and names

`Dinox Sync/` → `note/` or `material/` (by type) → card box folders (with their levels) → `YYYY-MM-DD/` (nested layout) → the file, named by note ID, title, created time, title and date, or your own template (`{{title}}`, `{{createDate}}`, `{{createTime}}`, `{{noteId}}`). Each level can be turned off. After a box is renamed or moved, or these settings change, the next sync moves and renames the synced notes. A note you moved yourself stays where you put it.

## Sync scope

On the settings page, turn on **Only the checked card boxes** and check the boxes (sub-boxes included). The next sync is a full one: notes that came into the scope arrive, notes that left it are offered for the trash.

## Content template

The settings page edits the Mustache template that renders each note (properties and body), checked before it is saved. Variables: `{{title}}`, `{{noteId}}` (keep it: notes are found by `noteId`), `{{type}}`, `{{content}}`, `{{audioUrl}}`, `{{createTime}}`, `{{updateTime}}`, `{{parentNoteId}}`, and the lists `{{#tags}}{{.}}{{/tags}}`, `{{#zettelBoxes}}{{.}}{{/zettelBoxes}}`. A new template applies as notes update; run a full sync to apply it to all.

## Keeping your edits

- A synced note you edited keeps your version; the sync says how many it kept. Send it to Dinox, or run “Drop local edits, take Dinox's version”.
- `ignore_sync: true` in a note's properties: syncs never touch it (the key can be changed).
- **Properties to keep** (`status, aliases`): your own properties on synced notes survive updates.

## Annotations

Child cards sync as notes of their own beside their parent, with `parent: "[[…]]"` linking it, so the parent's backlinks list them.

## Daily notes

With **Daily notes** on (and the core plugin Daily notes on), each sync links the day's synced notes in that day's daily note, between `<!-- Dinox -->` markers, under a heading of your choice, as links or embeds, at the top or bottom, with an optional preview line. “Open today's daily note” opens it.

## Images and recordings

Off (default): images link to Dinox, with expiring query parameters removed. On: images and recordings are saved in the vault as the note's attachments.

## Sending to Dinox

“Send this note to Dinox” (needs `noteId`), “Create this note in Dinox” (writes the new `noteId` back), and “Send selection to Dinox”, in the command palette, the editor's and the file's menus. Tags come from `tags` and the body's `#tags`.

## Reset

The settings page resets the sync to the last day, 3 days, week, month, or everything; the next sync pulls again what changed since.

## Coming from Obsidian

The default template, folders, names and properties (`noteId`, `ignore_sync`, `parent`) match the Obsidian Dinox Sync plugin. Open the same vault in atomd: notes already synced are found by `noteId`, not created again.

## Privacy

The token stays in this device's plugin settings, never in notes. The plugin talks to `aisdk.chatgo.pro`, and, when downloading images and recordings, to where they are. No analytics.
