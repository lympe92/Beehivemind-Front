# Admin · Statistics — Claude Guide

## Purpose
Everyone together: who signs up, how far they get, whether they come back, the app against the website (brief `USER-ACTIVITY-2026-12-21`, part 3; design page User Activity, frames 3a and 3b). One person is [Users](../user-management/CLAUDE.md).

## Route
`/admin/statistics` → `statistics.ts`, admin and up, here and in the API. `days`, `country` and `plan` are in the URL.

## Rules
- One request, `GET admin/statistics?days=7|30|90|365&country=&plan=`. Direct `RequestService`, local signals.
- **A figure of people is a link to those people.** Both the figure and the Users list name the same segment (`new.apiary`, `app_sent.iphone`, …), defined once in the API's `UserSegments`; its words are in `segmentLabel()` (`user-management/user-activity.ts`). A new figure is a segment there, a label here, a `people('…')` link. The API test compares every figure with its list.
- Records are not people and open nothing.
- **Unknown is never zero.** The log began on `recorded_since`: `active.before` is null, a month reads "Not recorded" or "Too early", and older channels and methods are "Not known".
- Under 20 people a share is not shown (`percent()`).
- Each figure is against the period before. There is no "compared with" choice: a year ago nothing was recorded.
- Store downloads (stage 5) and "on the latest version" (needs the app release that sends its version, stage 4) are in the design and not here yet.

## Related
[Root](../../../../../CLAUDE.md) · [Admin conventions](../user-management/CLAUDE.md#admin-zone-conventions)
