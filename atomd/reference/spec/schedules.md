# Schedules

A plugin wakes at set times (`docs/schedule.md`): a reminder,
a daily note made, a sync every hour, a pomodoro's end. atomd keeps its
schedules per vault on this device, so they outlive the plugin's run and
atomd's.

- `atomd.schedules.set {id, at? | cron? | every?, notify?, data?, missed?}`
  sets one, replacing its schedule of the same `id`; it answers `{id,
  next}`, when it is due next (ms). Exactly one of:
  - `at`, once: `"2027-01-01T09:00"` (that o'clock here, wherever the
    device is), with `Z` or an offset (that instant), or ms. A time past is
    due at once.
  - `cron`, again: five fields (minute hour day month weekday) in local
    time, with `*`, lists, ranges and steps, or `@hourly`, `@daily`,
    `@weekly`, `@monthly`, `@yearly`. When both day and weekday are given,
    either does. A time the clocks skip isn't due; one they go back over
    is due once.
  - `every`, again: seconds, 60 at least, from when it was set.
- `notify: {title, body?, silent?}` shows a system notification when it is
  due, as `notifications.show` (below); pressing it is `atomd.notifications.pressed`
  with the schedule's `id`. `data` (4 KB of JSON at most) comes back when
  it is due. `missed`: `"once"` (default) fires a schedule missed while
  atomd was closed once when it opens again; `"skip"` doesn't.
- When due, the plugin hears `atomd.schedules.due {id, at, late, data?}`,
  started first if it waits to be used (no activation to declare). Due
  within a minute; missed ones (`late: true`) once, however many were
  missed. A time once is then gone; a rule's next time is set.
- `atomd.schedules.cancel {id}`, `atomd.schedules.list` (its own, each with
  `next`). 64 schedules a plugin at most.
- Only while the plugin is on: turned off, its schedules don't fire and
  aren't caught up; removed, they are gone.
- On this device: another device of the user's has its own. A plugin that
  reminds of what the vault holds (a task's date) sets its schedules from
  the vault on each device.
- While atomd is closed nothing runs, and (for now) no notification shows:
  the system showing them at their time is to come.

```js
import { schedules } from "atomd";

await schedules.set({ id: "standup", cron: "55 9 * * 1-5", notify: { title: "Stand-up in 5 minutes" } });
await schedules.set({ id: "sync", every: 3600, missed: "skip" });
schedules.onDue(async ({ id, late }) => {
  if (id === "sync") await syncNow();
});
```
