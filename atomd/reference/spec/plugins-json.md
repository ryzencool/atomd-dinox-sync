# plugins.json

```json
{
  "enabled": ["codex-agent"],
  "developerMode": false,
  "approved": { "codex-agent": { "host": ["atomd.ui.*"] } },
  "roster": { "/Users/me/Notes": { "list": { "codex-agent": true }, "had": { "codex-agent": true } } }
}
```

This device's own file, in atomd's config folder. `roster` is, for each
vault, its plugin list and this device's plugins as they were when this
device last merged them (below).
