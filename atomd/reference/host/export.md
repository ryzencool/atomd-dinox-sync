# atomd.export

### atomd.export.run

Exports notes as files of its kind (API 2.0). Use call. Grant via contributes.exporters or capabilities.host.

```ts
Data: { seq: number; data?: string; from?: string; error?: string }
Result: null
```

### atomd.export.block

Draws its blocks in exported notes (API 2.0). Use call. Grant via contributes.codeBlocks, contributes.blocks, contributes.math or capabilities.host.

```ts
Data: { seq: number; items: { key: string; src?: string; text?: string }[] }
Result: null
```
