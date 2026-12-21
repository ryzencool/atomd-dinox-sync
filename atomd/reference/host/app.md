# atomd.app

### atomd.app.openUrl

Opens links in your browser (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { url: string }
Result: null
```

### atomd.app.setLook

Changes the window's look for the moment (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { set?: string; tokens: Record<string, LookValue | { light: LookValue; dark: LookValue }> | null }
Result: null
```
