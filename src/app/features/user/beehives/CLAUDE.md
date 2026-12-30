# Beehives — Claude Guide

> Follows [root conventions](../../../../../CLAUDE.md).

## Purpose
Manage beehives (κυψέλες) within apiaries — bulk-create, renumber, move to another apiary, set queen year, show QR code, delete.

**A hive has a number, never a name** (product decision, 2026-10). The number is an integer ≥ 1 and **the hive's own across the whole team** (owner's decision, 2026-12-29; it used to be unique within an apiary), so it goes with the hive when the hive moves; the API numbers new hives itself (the team's highest + 1) and answers a number another hive has with 422 `"Beehive {number} is already in {apiary}."`. Every page labels a hive through `beehiveLabel()` → "Beehive 12", or `beehiveTag()` → "#12" in a table cell under a **Beehive** header (both in `core/models/beehive.model.ts`).

## Route
`/user/beehives` → `beehives.ts` (`BeehivesComponent`), under `authGuard`.

## State & Data
- **Store:** `beehives` (`selectAllBeehives`, `selectBeehivesLoading`) + `apiaries` (`selectAllApiaries`) for the filter dropdown.
- **Service:** `core/services/beehive.service.ts` — `createBeehives(apiaryId, count)` (bulk, `hives_number`; the API picks the numbers), `updateBeehive` (sends `{ number }`), `moveBeehives(ids, apiaryId, movedAt)` (`POST beehives/move`, all or none), `deleteBeehive`. Lists come back sorted by `compareBeehives` (apiary, then number), so every list and dropdown fed from the slice is in number order. **Model:** `beehive.model.ts` (`number`, `uuid`, `queen?.year`, `lastMove`: where the hive came from and when, null for one never moved). The page also reads `treatmentSessions`, for the Move dialog's warning.

## UI specifics
- **Apiary filter** via `FilterBarComponent`; `selectedApiaryId` signal (0 = all). `beehives` is a `computed` filtered list.
- **Columns:** Beehive · Apiary (only when the filter is "All") · Queen Year. A hive that was moved to where it stands has a second, quieter line (`.dt__note`): "From North Field, 29 Dec 2026", under the apiary, or under the number when one apiary is chosen.
- **Move** (brief `MOVE-HIVE-2026-12-29`): a row button, present only when the team has a second apiary. `moveRow()` opens `MoveBeehivesModalComponent` with the apiary's hives (the pressed one ticked, others can go along), the other apiaries and, by hive, the treatments that still have a dose to give. The hive keeps its number, queen and records; the API writes the move in `beehive_moves`. Afterwards `beehives` **and** `apiaries` are reloaded (the apiaries carry hive counts). A treatment stays under the apiary it started in and still counts the hive: doses belong to the session, not to a hive, so nothing on the To-Do list moves.
- **Inline edit** (not a modal): `editingId` + `editForm` (`FormsModule`, `[(ngModel)]`), confirmed with `confirmEdit()`. The **Number** field is a numeric input; `numberError()` says what is wrong under it (required · whole number ≥ 1 · a number another hive of any apiary has, found in the slice · the API's refusal) and disables Save.
- **Bulk create:** enter a count → `createBeehives(apiaryId, count)`. The field and its button are always in the bar. They create in `createApiaryId()`: the apiary in the filter, or the only one the team has. With several apiaries and "All" in the filter they are disabled and a line under them says to choose an apiary.
- **Status** (brief `BEEHIVES-STATUS-2026-12-29`): a column with each hive's current diagnosis as `<app-diagnosis-badge>`, from `DiagnosisService.getBeehives()` (`GET diagnosis/beehives`, read once in `ngOnInit`, kept by hive id). The badge is a reading only; the row's first action, **Diagnosis** (brief `DIAGNOSIS-BUTTON-2026-12-30`), opens `DiagnosisModalComponent` with `{ beehiveId }`. A hive that was never inspected shows a dash and has no such button.
- **QR code:** `showQr()` opens `QrCodeModalComponent` with the beehive `uuid`.

## Patterns / gotchas
- Mutations dispatch `BeehivesActions.reload()` (not apiaries).
- Local validation before save: number required, integer, ≥ 1 (inline, under the field); queen year ≥ 2000 or empty (`toast.error`).
- **A taken number:** `updateBeehive` carries `inlineErrors(422)`, so the interceptor leaves only that status to the row — the server's message goes into `numberRefusal` and shows under the field; typing again clears it. Every other status (401 included) is still handled by the interceptor.
- `updateBeehive` sends only `number` — the queen year typed in the row is not part of the PUT (it never was; the service dropped it before the number change too).
- The delete dialog gets `label` ("Beehive 12") and targets labelled "Beehive 3 · North Field" — the queen can move to a hive in another apiary.

## Empty page
`emptyState` (both slices loaded, no hive at all): `no-apiary` → "Add an apiary first" (to `/user/apiary`, the filter bar is hidden); `none` → "No hives yet", whose "Add a hive" is `addFirstHive()`: the one apiary is chosen when there is only one, the count set to 1, then the usual `addBeehives()`. A filter that matches no hive keeps the table's line.

## Deep links (Getting started)
`?add=1&apiary=ID` (the guide's Add a hive step): the page has no add dialog, so the apiary is chosen in the filter (the one named, or the first), the Beehives to Create field gets 1 and the focus. `apiary` is optional. See the root `CLAUDE.md`, "Getting started (tutorials)".

## Related
[Root](../../../../../CLAUDE.md) · [Apiaries](../apiary/CLAUDE.md) · qr-code-modal, filter-bar, data-table UI.
