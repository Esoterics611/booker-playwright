# Requirements and evidence

Checked on 24 December 2026, at the end of Part 8, and again on 25 December after two repairs.

## Tasks

| Requirement | Met | Evidence |
|---|---|---|
| 1. Config with projects, CI-only retries, failure artifacts, HTML report | Yes | `playwright.config.ts`. A test broken on purpose saved a trace, a screenshot and a video |
| 2. Typed API client | Yes | `src/api/` |
| 2. Login, room, booking, overlap, invalid data | Yes | `tests/api/`. Bad dates get a 4xx without an error text, reported as BUG-03 |
| 3. Setup project with `storageState` | Yes | `tests/setup/auth.setup.ts` |
| 3. Fixtures for page objects, API client and a room per test | Yes | `src/fixtures/test.ts`. A test that threw halfway still had its room deleted |
| 4a. A room created through the API appears on the home page | App bug | BUG-01. One test expects the failure, another checks the card with only our room in the real answer |
| 4b. A guest books a room and sees the confirmation | Yes | `tests/ui/guest/booking.spec.ts` |
| 4c. Contact form validation, data-driven | Yes | `contactCases` in `db/data.yaml`, one row per field |
| 4d. A valid message is sent | Yes | `tests/ui/guest/contact.spec.ts` |
| 5a. A room created in the admin panel, verified through the API | Yes | `tests/ui/admin/rooms.spec.ts` |
| 5b. A booking in the report | Yes | `tests/ui/admin/report.spec.ts`. It makes its own booking, so that tests stay independent |
| 5c. A message in the inbox, marked as read | Yes | `tests/ui/admin/messages.spec.ts`. It sends its own message |
| 6a. Empty room list | Yes | `tests/network/home.spec.ts` |
| 6b. A 500 on booking shows an error | Partly, app bug | Errors are shown for a proper error list. The 500 that the app itself sends crashes the page, BUG-13 |
| 6c. `waitForResponse` with a payload check | Yes | `tests/network/booking.spec.ts` |
| 7. CI with 2 shards and the HTML report | Yes | `.github/workflows/e2e.yml`, green without retries. The report is also [online](https://esoterics611.github.io/booker-playwright/) |
| 7. README | Yes | `README.md` |
| Tags for `--grep` | Yes | `@smoke`, `@api`, `@ui`, `@regression` |

## Engineering rules

| Requirement | Met | Evidence |
|---|---|---|
| Independent tests, `--workers=4 --repeat-each=3` | Yes, outside a site reset | 178 of 178 passed on both days. A run through a room reset lost 2. Another visitor's message broke the inbox test on the phone project, which is repaired |
| Set up through the API, verify in the UI, and the reverse | Yes | No test uses the UI for its preconditions |
| Role, label, text and test ID locators, none in test files | Yes | ESLint rejects raw locators in tests. One `div` in `ContactForm.ts` is narrowed by role and label |
| No hard waits | Yes | No matches for `waitForTimeout` in `src` and `tests`. Lint fails on it |
| No secrets in code | Yes | `src/config/env.ts` reads them. `scripts/check-repo.sh` looks for them |
| Types and lint | Yes | `npm run typecheck` and `npm run lint` pass, also in CI |
| Readable failures | Yes | `test.step` in tests with several steps, and messages where the default is unclear |

## Deliverables

| Requirement | Met | Evidence |
|---|---|---|
| Runs with the three commands and nothing else | Yes | Fresh clone with no browsers installed: 60 of 60 passed |
| Green workflow run | Yes | See the badge in the README |
| Incremental commits | Yes | `git log` |
| List of bugs | Yes | 15 in `docs/BUGS.md` |
| Bonus tasks | No | Left out on purpose. Candidates are in `ideas.md` |
