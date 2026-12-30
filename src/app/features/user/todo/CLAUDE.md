# Todo & Calendar — Claude Guide

> Follows [root conventions](../../../../../CLAUDE.md). Covers both the `todo/` and sibling `calendar/` folders (same route group).

## Purpose
An **agenda**: scheduled/overdue tasks (mostly treatment instances) shown as a list and on a calendar.

## Routes (`user.routes.ts`, under `authGuard`)
| Path | Component | Role |
|------|-----------|------|
| `/user/todo` | redirects → `/user/todo/list` | |
| `/user/todo/list` | `todo/todo-list/todo-list.ts` (`TodoListComponent`) | Overdue + upcoming agenda items grouped by date |
| `/user/todo/calendar` | `calendar/calendar-page.ts` (`CalendarPageComponent`) | Calendar of inspections, feedings, harvests and treatment doses |
| `/user/calendar` | redirects → `/user/todo/calendar` | (legacy alias) |

## State & Data
- **`todo-list`:** no store for the items — loads via `AgendaService.getAll()` into an `items` signal (`apiaries` slice for the badge names). `AgendaItem` has `isOverdue`, `scheduledDate`, `entityType`, `entityId`, `apiaryId`. The page is the design system's to-do list: one flat `pending` list sorted by date (checkbox · title · apiary badge · date, overdue dates in the danger colour) and a `done` section for items ticked this session. There is no composer — an agenda item is created by scheduling a treatment, not typed here.
- **`calendar-page`:** four kinds of entry (brief `CALENDAR-ALL-RECORDS-2026-12-30`), all from the **store** (`inspections`, `feeding`, `harvest`, `treatmentSessions`, `beehives`), built by the pure `calendar/calendar-events.ts` (`CALENDAR_KINDS`, `calendarEvents(sources, shown)`; spec beside it). A record is one entry titled `beehiveLabel()`, but the records of one kind, one day and one apiary are a single entry titled "Kalamos North · 40 hives" (owner's choice 2026-12-30; needs the `apiaries` slice); a treatment is one entry per dose, titled with the type's name: done on `actualDate ?? scheduledDate`, planned on `scheduledDate` with "(planned)" (the only entries in the future), skipped left out. Ids are `kind-id` because the views track by id. The row above the calendar is legend and filter in one (checkboxes, a small chip as the swatch; not stored). `CalendarEvent.label` is the kind's word: the day view's gutter and the chip's tooltip. Clicking an entry navigates to its kind's page (`/user/inspections?id=…`, `/user/feeding`, `/user/harvest`, `/user/treatments/details`). `toDate()` reads a date-only string as local midnight, not UTC.

## Patterns / gotchas
- **Mark done:** only `entityType === 'treatment_instance'` items have an enabled checkbox (`completable()`) → `TreatmentInstanceService.update(id, { status: 'done' })`, then add to a local `doneIds` set and dispatch `NotificationsActions.reload()` (keeps the notification bell in sync). Inspection items render a disabled checkbox: an inspection is recorded, not ticked.
- Row layout is the tokens-only `todo-list.scss` (`.todo-row*`); everything else is the app vocabulary.

## Empty page
`todo-list.ts` shows `<app-empty-state>` "Nothing scheduled" when the agenda answered with no item (`loaded` + `isEmpty`; a failed request keeps the one-line state). The page has no add button of its own, so its button goes to `/user/treatments`. The copy says doses: an instance is one dose per scheduled date, not one per hive.

## Getting started
Ticking a dose reloads `treatmentSessions` as well as the notifications (it did not before): the sessions' doses-done counts live there, and the guide's "Tick a dose" step reads the same fact from the API. The guide's "See the calendar" step opens `/user/todo/calendar` and ticks when pressed.

## Related
[Root](../../../../../CLAUDE.md) · [Apiaries](../apiary/CLAUDE.md) (apiary-view shares mark-done) · [Treatments](../treatments/CLAUDE.md) · calendar UI component.
