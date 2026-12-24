# Booker Playwright

[![E2E](https://github.com/Esoterics611/booker-playwright/actions/workflows/e2e.yml/badge.svg)](https://github.com/Esoterics611/booker-playwright/actions/workflows/e2e.yml)

A Playwright Test and TypeScript suite for the UI and REST API of
[Restful Booker Platform](https://automationintesting.online/), a public practice app for a small hotel.

## Setup

You need Node 20.19 or newer.

```bash
npm ci && npx playwright install && npx playwright test
```

Nothing else is needed: settings come from the committed `.env.example`, which holds the practice app's
published login. To use other values, copy it to `.env` or set the variables in the shell. The shell wins over
`.env`, and `.env` wins over `.env.example`.

On a bare Linux machine, browsers also need system libraries: `npx playwright install --with-deps`.

## Running parts of the suite

| What | Command |
|---|---|
| Smoke tests | `npm run test:smoke` |
| API tests, no browser | `npm run test:api` |
| UI tests | `npm run test:ui` |
| One project | `npx playwright test --project=firefox` |
| One tag | `npx playwright test --grep @regression` |
| One test, by its title | `npx playwright test -g "a guest books a room"` |
| The last HTML report | `npm run report` |
| Lint and type-check | `npm run lint` and `npm run typecheck` |

The projects are `api`, `chromium`, `firefox` and `mobile-chrome` (Pixel 7). A fifth one, `setup`, logs in before
the others start. The tags are `@smoke`, `@regression`, `@api` and `@ui`.

Some tests show a ✘ and still count as passed. They cover known bugs in the app and are expected to fail. When a
bug is fixed, its test turns red, so that somebody removes the mark.

## Architecture

```mermaid
flowchart LR
  data[db/data.yaml] --> schema[src/db<br>checks the rows]
  schema --> tests
  tests[tests] --> fixtures[src/fixtures<br>setup and cleanup]
  fixtures --> pages[src/pages<br>locators and actions]
  fixtures --> api[src/api<br>typed clients]
  fixtures --> builders[src/data<br>unique test data]
  pages --> app[(Live app)]
  api --> app
```

- **Tests** hold the steps and the assertions, and no locators.
- **Fixtures** give each test what it asks for, such as a fresh room or a page object, and clean up afterwards,
  also when the test fails.
- **Page objects** are the only place with locators. **API clients** return the status and the body of every
  answer.
- **Data-driven cases** are rows in `db/data.yaml`. A new invalid booking or contact message is a new row, not new
  code.

## Design decisions and trade-offs

- **Data is created through the API, and the result is checked in the UI, or the other way round.** This keeps UI
  tests short and focused on one thing.
- **Every test has its own room.** Tests can run in any order and in parallel. The price is a few extra requests
  per test.
- **One login, shared by all tests.** The live site ends every session about every 10 minutes, so a request that
  is refused logs in again and is repeated once.
- **Tests describe what the app should do.** Where it does something else, the test is marked as an expected
  failure with a bug ID. The exception is an empty error body (BUG-03): the test asserts it as it is, because the
  request itself is rejected correctly.
- **The new-room test has two halves.** The home page shows only the first 3 rooms, so a new one never appears
  (BUG-01). One test expects that failure. Another leaves only our room in the app's real answer and checks its card.
- **Types are not checked against real answers.** The API types describe what was observed. The tests compare whole
  bodies, which catches most differences.
- **Retries are on in CI only.** Locally a flaky test should be noticed, not hidden.

## Known flaky areas

- **The site deletes all rooms every 10 minutes.** A test that is running at that moment can lose its room and
  fail. In a run of 178 tests through such a reset, two failed. In CI, two retries cover this. Locally, run the
  test again.
- **The site is shared and public.** It can be slow, and other people's data is always present. The tests only look
  at records they created.
- An interrupted run can leave data behind. This finds it, and removes it when `--delete` is added:

```bash
node --env-file=.env.example scripts/leftovers.mjs
```

## Bugs found in the app

14 bugs are described in [`docs/BUGS.md`](docs/BUGS.md), with steps, expected and actual results. The most important:

| Bug | Summary |
|---|---|
| BUG-07 | Guest messages, with names, emails and phone numbers, can be read without logging in |
| BUG-13 | The booking page crashes when the server fails, and the guest does not learn whether the room was booked |
| BUG-01 | A new room does not appear on the home page when there are already 3 |
| BUG-02 | A stay cannot end on the day the next one starts |

[`docs/APP_NOTES.md`](docs/APP_NOTES.md) records how the app really behaves, with evidence.

## CI

[`e2e.yml`](.github/workflows/e2e.yml) runs on every push: lint and type-check first, then the suite in two shards. The
results are merged into one HTML report, which is uploaded as `playwright-report` even when tests fail.

## Next steps

1. Check the real API answers against schemas, so that a changed field is reported by name.
2. Add an accessibility scan of the booking page. Four of the bugs in the list are accessibility problems, found by hand.
3. Test the app in a container of our own. It would end the 10-minute resets and the shared data.
4. Add a visual check of the home page.

More ideas are in [`ai/notes/ideas.md`](ai/notes/ideas.md).

## How AI was used

AI tools were used, as the assignment allows. The working rules are in [`CLAUDE.md`](CLAUDE.md), the prompts in
[`ai/prompts/`](ai/prompts), and the questions, decisions and session notes in [`ai/notes/`](ai/notes).

## Time spent

To be added by the author.
