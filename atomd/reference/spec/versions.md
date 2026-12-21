# Versions

`api` in manifest.json is the API's major version: 2. atomd refuses a plugin
written for another, except a package of data alone (themes, icon packs),
which calls nothing. Within it, set `minApi` to the highest level your plugin
relies on (`2.N`); `atomd plugin check` infers it from the host API names it
sees. Use `minAtomdVersion` when you also need a specific atomd app release.

| API level | Added |
|---|---|
| API 2.0 | the API as this spec has it. Names follow one rule: `atomd.<area>.<verb>` for calls, past tense for events, and a request event answered by a call of its own name with its `seq` (Names, above) |
