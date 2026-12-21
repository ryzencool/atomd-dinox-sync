# atomd.commands

### atomd.commands.setContext

Shows its commands only where they apply (API 2.0). Use call. Grant via contributes.commands or capabilities.host.

```ts
Data: { key: string; value: unknown }
Result: null
```

### atomd.commands.list

Sees atomd's and other plugins' commands (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: CommandInfo[]
```

### atomd.commands.run

Runs atomd's and other plugins' commands (API 2.0). Use call. Grant via exact name in capabilities.host.

```ts
Data: { id: string }
Result: boolean
```
