# atomd.commands

### atomd.commands.list

Sees atomd's and other plugins' commands (API 1.29). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: CommandInfo[]
```

### atomd.commands.run

Runs atomd's and other plugins' commands (API 1.29). Use call. Grant via exact name in capabilities.host.

```ts
Data: { id: string }
Result: boolean
```
