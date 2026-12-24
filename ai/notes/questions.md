# Questions and conflicts

Places where the assignment conflicts with itself, or may conflict with the live app.
Each one stays here with its answer, so the reasoning can be checked later.

## Decided

| # | The assignment says | The conflict | Decision |
|---|---|---|---|
| 1 | 5(b) checks "the booking made in 4(b)", 5(c) "the contact message from 4(d)" | Tests must be independent and create their own data | Each admin test creates its own booking or message through the API |
| 2 | The suite runs with `npm ci`, `npx playwright install` and `npx playwright test`, "with no other steps" | Credentials come from `.env`, which a fresh clone doesn't have | Load `.env` first, then fall back to the committed `.env.example`, which holds the app's published login |
| 3 | No other assertion libraries | The bonus suggests zod | zod validates data files only. Every assertion uses Playwright's `expect` |
| 4 | Admin login returns "a token/cookie" | The live app returns only a cookie, with an empty body | The test asserts the cookie |
| 5 | Invalid bookings return "4xx with an error" | Missing names return 400 with an error list. Bad dates return 409 with an empty body | Assert what really happens and report the gap as BUG-03 |
| 6 | A room created through the API appears on the home page | The page shows only the first 3 rooms, and the site already has 3 | Two tests: one on the real page, expected to fail with BUG-01, and one that shows our real room's card |
| 7 | Mock the rooms API with `page.route` | It would not work if the server made the request | It works: the browser itself calls `/ui-api/room` |
| 8 | Log in once and reuse the session | The site ends every session about every 10 minutes, also during a run | Log in once as asked. A request that gets 403 logs in again and is repeated, so cleanup works too |
| 9 | A 500 on booking shows "an error, not a silent failure" | The page shows errors it knows, but crashes on the 500 that the app itself sends | Two tests: one for a proper error list, and one expected to fail with BUG-13 |
| 10 | `npx playwright install` is enough | On a bare Linux machine, browsers also need system libraries | CI installs them with `--with-deps`, and the README says so |
| 11 | The suite passes with `--workers=4 --repeat-each=3` | The site deletes all rooms every 10 minutes. A test that is running at that moment loses its room, and nothing in the suite can prevent that | It passes when no room reset falls inside the run. A run through a reset lost two tests out of 178. CI retries cover this |

## Open

None at the moment.
