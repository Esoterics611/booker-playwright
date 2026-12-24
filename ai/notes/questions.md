# Questions and conflicts

Places where the assignment conflicts with itself, or may conflict with the live app.
Each one stays here with its answer, so the reasoning can be checked later.

## Decided

| # | The assignment says | The conflict | Decision |
|---|---|---|---|
| 1 | 5(b) checks "the booking made in 4(b)", 5(c) "the contact message from 4(d)" | Tests must be independent and create their own data | Each admin test creates its own booking or message through the API |
| 2 | The suite runs with `npm ci`, `npx playwright install` and `npx playwright test`, "with no other steps" | Credentials come from `.env`, which a fresh clone doesn't have | Load `.env` first, then fall back to the committed `.env.example`, which holds the app's published login |
| 3 | No other assertion libraries | The bonus suggests zod | zod validates data files only. Every assertion uses Playwright's `expect` |

## Open

| # | The assignment says | Why it may not hold | Settled in |
|---|---|---|---|
| 4 | Admin login returns "a token/cookie" | It may be only one of the two | Part 0, item 1 |
| 5 | Invalid bookings return "4xx with an error" | Some error responses may have an empty body | Part 0, items 5 and 6 |
| 6 | A room created through the API appears on the home page | The page may show only the first 3 rooms | Part 0, item 9 |
| 7 | Mock the rooms API with `page.route` | That only works if the browser makes the request, not the server | Part 0, item 8 |
| 8 | Log in once and reuse the session | The site resets its data periodically, which may end the session during a run | Part 3 |
| 9 | `npx playwright install` is enough | On a bare Linux machine, browsers also need system libraries (`--with-deps`) | Part 7 |
