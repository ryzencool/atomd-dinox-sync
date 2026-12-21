# Marks in the sidebar

`atomd.workspace.decorateFiles` marks files and folders in the sidebar's tree, as
Obsidian plugins that color or badge files do:

```ts
host.call("atomd.workspace.decorateFiles", { set: "status", files: {
  "Projects/Plan.md": { icon: "check", color: "success", tooltip: "Done" },
  "Inbox": { badge: "12", color: "primary" },
}});
```

- `icon` is a name atomd has, `badge` at most 8 characters, `color` one
  of `primary`, `destructive`, `success`, `link`, `marker`,
  `muted-foreground` (the icon's and badge's), `tooltip` at most 200.
- A call replaces its set whole; `files: null` removes it. Up to 5000
  files a set, 8 sets a plugin. Paths are the vault's, folders without a
  trailing `/`. Marks stay on a path: when a file moves, set them again
  (`vault.changed` says it moved).
- atomd draws them from what it keeps: no plugin code runs as the tree
  scrolls or redraws. They go when the plugin stops.
