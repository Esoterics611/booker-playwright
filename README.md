# Booker Playwright

[![E2E](https://github.com/Esoterics611/booker-playwright/actions/workflows/e2e.yml/badge.svg)](https://github.com/Esoterics611/booker-playwright/actions/workflows/e2e.yml)

Playwright and TypeScript tests for the website and REST API of
[Restful Booker Platform](https://automationintesting.online/), a practice app for a small hotel.

By Ronnie Rendel.

- **[Developer Documentation](docs/DEVELOPER.md)**: how the suite is built, why, and how to extend it
- **[Latest test report](https://esoterics611.github.io/booker-playwright/)**: published by CI after every push to `main`

## Setup

You need Node 20.19 or newer.

```bash
npm ci && npx playwright install && npx playwright test
```

No other steps. The settings come from `.env.example`. To use your own, copy it to `.env`.

On a bare Linux machine, browsers also need system libraries: `npx playwright install --with-deps`.

## Run a part of the suite

```bash
npx playwright test --project=firefox
npx playwright test --grep "@smoke"
npx playwright test -g "a guest books a room"
npm run report
npm run lint
npm run typecheck
```

- **Projects:** `api`, `chromium`, `firefox`, `mobile-chrome`
- **Tags:** `@smoke`, `@regression`, `@api`, `@ui`

Some tests show a ✘ and still count as passed. They cover known bugs in the app and are marked as expected failures.

## Architecture

```mermaid
flowchart LR
  tests[tests] --> fixtures[fixtures]
  fixtures --> pages[page objects]
  fixtures --> api[API clients]
  pages --> app[(app)]
  api --> app
```

- `tests/`: the steps and the checks
- `src/fixtures/`: gives each test a fresh room, and deletes it afterwards
- `src/pages/`: page objects, the only place with locators
- `src/api/`: typed API clients
- `db/data.yaml`: invalid inputs for the data-driven tests, one row per test

The fixtures, the data-driven tests and the other patterns are explained in the
**[Developer Documentation](docs/DEVELOPER.md)**.

## Design decisions and trade-offs

- **Every test creates its own data and deletes it.** Tests can run alone, in any order and in parallel. The price
  is a few extra requests per test.
- **Test data is created through the API, and the result is checked in the browser, or the other way round.** This keeps
  the browser tests short.
- **One login for all tests.** The site ends sessions after about 10 minutes. When a request is rejected with a 403, the
  suite logs in again and repeats it.
- **Known bugs stay visible.** A test that finds a bug is not skipped. It is marked as an expected failure, with the bug
  number.
- **Types are not checked against real answers.** They describe the answers seen while building the suite.

## Known flaky areas

- **The site deletes all rooms every 10 minutes.** A test running at that moment can fail. CI retries it. Locally,
  run it again.
- **The site is shared.** Other people's data is always there, and the site can be slow.

## Bugs found

The five most important. All 15 are in [docs/BUGS.md](docs/BUGS.md).

| Bug | Steps | Expected | Actual |
|---|---|---|---|
| **Messages are public** (BUG-07) | Without logging in, call `GET /api/message/{id}` | 401 or 403 | 200, with the guest's name, email and phone |
| **Booking page crashes** (BUG-13) | Book a room while the server answers 500 | An error message | The whole page is replaced by "This page couldn't load" |
| **New room is not shown** (BUG-01) | With 3 rooms on the site, create a fourth. Open the home page | The new room is listed | Only the first 3 rooms are shown |
| **Back-to-back stays refused** (BUG-02) | Book 6 to 8 March, then 4 to 6 March in the same room | Accepted | 409. But 8 to 10 March is accepted |
| **No reason for refused dates** (BUG-03) | Book dates that overlap another stay | An error message | 409 with an empty body |

## Next steps

1. Check API answers against schemas.
2. Add an accessibility scan of the booking page.
3. Run the app in our own container, to avoid the shared data and the resets.

## How AI was used

I planned a data-driven structure, based on my earlier automation work, and used an AI assistant to write the code.
Then I tested, reviewed and corrected it. The rules and prompts are in [CLAUDE.md](CLAUDE.md) and [ai/](ai).

## Time spent

14 hours in total.

**Thursday, 3 hours**

- Read the requirements and explored the site: 1 hour
- Planned the architecture and built the suite with AI: 2 hours

**Friday, 1 hour, Saturday night, 3 hours, and Sunday, 7 hours**

- Testing, debugging, documentation, and sorting out conflicts in the requirements: 4 hours
- Step-by-step code review: 5 hours
- Final review and README: 2 hours

A working version was ready after 3 hours. I spent the rest on reviewing the AI's code critically and preparing to
defend the code in an interview.
