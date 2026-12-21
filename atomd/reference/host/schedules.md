# atomd.schedules

### atomd.schedules.set

Wakes itself at set times (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: ScheduleSet
Result: { id: string; next: number | null }
```

### atomd.schedules.cancel

Wakes itself at set times (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { id: string }
Result: null
```

### atomd.schedules.list

Wakes itself at set times (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: void
Result: Schedule[]
```
