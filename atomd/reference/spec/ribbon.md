# Ribbon

The ribbon is the strip of buttons left of the sidebar, as Obsidian's
(`addRibbonIcon`). It shows while a plugin that is on has a button in it,
also with the sidebar hidden. atomd draws it from the manifests: a button
shows before its plugin runs, and costs nothing until it is pressed.

`contributes.ribbon`: at most 4 buttons, `[{id, icon, title,
command | view}]`.

| Field | |
|---|---|
| `id` | `[a-z0-9-]+`, once per plugin. The button's test id is `ribbon-<plugin>-<id>` |
| `icon` | An icon name (Views, below), or an `.svg` file in the package (`icons/graph.svg`: relative, inside it, at most 32 KB). Draw it with `currentColor` so it follows the theme. A file that can't be read shows a puzzle piece |
| `title` | Its tooltip and accessible name |
| `command` | One of its `commands`: pressing the button runs it, as quick open does (`atomd.commands.invoked` with the open note as `context`) |
| `view` | One of its `views`: pressing focuses its tab when it has one, else opens it, as `atomd.view.open` with no state. On the phone a companion view shows in the right drawer, and pressing again puts it away |

A button has exactly one of `command` and `view`. Buttons are in the
plugins' order, then the manifest's.

Unlike Obsidian's `addRibbonIcon(icon, title, callback)`, a button is data
and its action a command: a plugin runs in its own engine and is reached
asynchronously, so a button that waited for its JS to say what it is would
show late, or not at all while the plugin starts or has stopped.
