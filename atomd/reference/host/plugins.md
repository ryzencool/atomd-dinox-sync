# atomd.plugins

### atomd.plugins.call

Calls other plugins using exact call grants in capabilities.host (API 2.0). Use call. Grant via an exact atomd.plugins.call:<plugin>:<method> in capabilities.host.

```ts
Data: { plugin: string; method: string; args?: unknown; timeout?: number }
Result: unknown
```

### atomd.plugins.request

Answers other plugins (API 2.0). Use call or post. Grant via manifest contributes.api.

```ts
Data: { seq: number; result?: unknown; error?: string | null }
Result: null
```

### atomd.plugins.emit

Tells other plugins of its events (API 2.0). Use call. Grant via manifest contributes.events.

```ts
Data: { topic: string; data?: unknown }
Result: { heard: number }
```

### atomd.plugins.list

Lists plugins named in exact call or listen grants in capabilities.host (API 2.0). Use call. Grant via exact call or listen entries in capabilities.host.

```ts
Data: void
Result: PluginInfo[]
```
