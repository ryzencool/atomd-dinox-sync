# atomd.review

### atomd.review.propose

Proposes changes to your notes for you to review (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; reason?: string } & ({ text: string; ifHash?: string } | { edits: Edit[]; ifHash?: string } | { before: string })
Result: { changed: boolean }
```

### atomd.review.list

Sees the changes waiting for your review (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path?: string }
Result: { version: number; changes: ReviewChange[] } | { files: { path: string; sources: string[] }[] }
```

### atomd.review.settle

Accepts or rejects the changes waiting for your review (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; accept: boolean; ids?: number[] }
Result: null
```
