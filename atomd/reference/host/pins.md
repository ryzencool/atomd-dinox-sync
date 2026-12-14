# atomd.pins

### atomd.pins.list

Sees your pinned notes and folders (API 1.59). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: { enabled: boolean; pins: { path: string; folder: boolean }[] }
```
