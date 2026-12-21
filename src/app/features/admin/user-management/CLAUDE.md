# Admin · User Management — Claude Guide

> ⚠️ **Admin zone uses a lighter pattern than the user zone** — see [Admin conventions](#admin-zone-conventions) below.

## Purpose
Who signed up, how far each one got, and a page per account with what it did and what may be done about it (brief `USER-ACTIVITY-2026-12-21`, design page User Activity).

## Routes
- `/admin/users` → `user-management.ts`, the list
- `/admin/users/:id` → `user-detail/user-detail.ts`, one account

**Activity is for admin and superadmin.** The API leaves it out for anyone below (`summary` / `activity` null, activity filters ignored): a moderator gets the list of accounts and, on the page, the header with its actions.

## Files
- `user-activity.ts`: the shapes and **every word about activity** (events, sources, days, journey cells). Pure, with a spec. A new event type in the API's `ActivityLog::TYPES` needs a line in `eventText()`.
- `journey-track/`: a row's six segments. `shared/components/ui/bar-list/`: named amounts as bars.

## State & Data
- Direct `RequestService`, local signals: `GET admin/users` (20 a page, plus `summary` for the tiles and `hidden_tests`), `GET admin/users/:id` (`{ user, activity }`), `GET admin/users/:id/activity?source=app|website&before=ID` (30 lines at a time), `PATCH …/test`, `PATCH …/status`, `POST …/force-confirm`, `DELETE …`.
- **The filters are the URL** (`search step app active plan status tests page`), so a list can be linked to. A row passes them on in the router state and "« Users" comes back to the same list.
- `segment`, `days` and `country` come from a figure in [Statistics](../statistics/CLAUDE.md): the list holds exactly the people it counted, says so in a callout, and "Show everyone" drops them.
- **Journey:** `step` (1 to 6) is where the account is, decided by the API's `Journey` class. Coming back counts as the sixth step only on top of a record: someone who returned without an apiary is stopped at "Signed in", with the last segment filled.
- A moment that was never recorded reads "Time not recorded"; a last-active date with no source reads "or later". Never a guess and never a zero.
- "Have the app" is everyone who ever signed in to it.
- Confirm email, Suspend, Ban, Activate, Delete and "Mark as test" live on the account's page only. The delete message names what else goes. Test accounts are out of the list, its tiles and every statistic.
- **Teams:** the name cell adds "Editor · Daniel Hart's team" or "Owner · 2 team members". An editor's `plan` is the owner's, hence "via owner"; Hives is the team's, Records the account's own.

## Admin zone conventions
These differ from the user-zone conventions in the [root](../../../../CLAUDE.md):
- **Direct `RequestService`** (no per-entity service, no `fromApi` mapping — admin types are local `interface`s in snake_case).
- **Local-signal state**, server-side pagination — **not** NgRx.
- **Inline data shapes** (`PaginatedResponse<T>`, `AdminUser`) declared in the component.
- Success reloads silently (no `ToastService`); a load failure renders `<app-error>` with a retry inside the page.
- **Visuals are the dashboard's:** `.app-page` + `.app-page-header`, `.card` (`[flush]` around a `DataTable`), `.app-btn`, `.app-badge`, `.fb`. Forms are `FormModalComponent` + `DynamicField[]`; confirms are `ModalService.confirm`. No admin-only CSS.

## Related
[Root](../../../../CLAUDE.md) · `store/employee-auth/` · [Employees](../employee-management/CLAUDE.md) · [Coupons](../coupons/CLAUDE.md) · [Raw Data](../raw-data/CLAUDE.md).
