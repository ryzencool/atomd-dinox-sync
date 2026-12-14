# atomd.data

### atomd.data.download

Downloads files into its own folder (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { url: string; to: string; sha256?: string; headers?: Record<string, string> }
Result: { path: string; size: number; sha256: string }
```

### atomd.data.unzip

Unpacks archives in its own folder (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { from: string; to: string; include?: string[] }
Result: { files: string[]; bytes: number }
```

### atomd.data.pick

Copies files you pick into its own folder (API 1.60). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { to: string; title?: string; filters?: { name?: string; extensions: string[] }[]; multiple?: boolean }
Result: { path: string; name: string; size: number }[] | null
```
