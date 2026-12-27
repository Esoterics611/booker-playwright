# Restful Booker Platform: Playwright suite

Take-home assignment. A Playwright Test + TypeScript suite covering the UI and REST API of
https://automationintesting.online, a public practice app shared with other people.
Time box: about 3 hours. The author must be able to explain and change every line.

## Working agreement: the author owns every line

This applies to every session and every task here, and comes before speed. The author has to defend this
code in a review and change it live. Working code that the author can't explain is not done.

For each part in `ai/prompts/`:

1. **Plan, then wait.** Say what you will build, which files, and why. List the real decisions with the
   options and your recommendation. Write no code until the author says go.
2. **Small steps.** One file or one idea at a time. Say what is coming and why before you write it.
   Before running a command, say what it does. After it, explain what the output shows.
3. **Explain what you wrote.** For each piece:
   - what it does, in plain words, line by line where it isn't obvious
   - why it is done this way, and which simpler or common alternative you rejected
   - what would break without it
   - any new Playwright or TypeScript idea, compared with pytest where that helps
4. **Check understanding.** At the end of a part, trace one test from start to finish in the order things
   run. Then ask three questions about it, one at a time. Wait for each answer and correct it honestly.
   Use the list "The author must be able to explain" in that part's prompt.
5. **Hands-on.** Give the author the exercise from the prompt. Give hints, not the solution.
6. **Commit on approval.** Show the changed files and the message, and commit only when the author agrees.
   Then push, because this cloud machine is temporary.

If the author can't explain something, simplify the code or explain it another way. Don't move on.
"Just do it" from the author skips the waiting for that step, never the explanation.
Keep explanations in the chat, in short sections. Code comments only say why, where it isn't obvious.

## How to work in this repo

- Do one part at a time. Do not start the next part until the author asks.
- Never report something as passing unless you ran it in this session. Show the real output.
- Prefer the smallest code that does the job. No base classes, helpers or options without a second user.
- If the app contradicts the assignment, stop and say so. Do not bend a test until it goes green.
- One commit or more per part, with messages that say what changed and why. Never squash.
- Commit under the repository owner's GitHub identity. A message ends with its body, without trailers.
- Bonuses come last, and only when everything else is green.

## Session notes

Every session keeps `ai/notes/` up to date, in the same commits as the work:

- `questions.md`: each conflict in the assignment, or between it and the app, as soon as it is found.
  Say how it was settled, or where it will be.
- `ideas.md`: ideas worth keeping that nobody has agreed to build.
- `sessions.md`: one entry per session, newest first: done, decided, not done yet.

## Clean delivery

This repo is public and is the deliverable. Everything in it must be fit for a reviewer to read.

- `scripts/check-repo.sh` runs after every tool that can change files. Fix what it reports straight away.
- It only finds what a pattern can find. Before each commit, read the whole diff as the reviewer would.
- Keep scripts and prompts in the repo. Keep private messages and personal details out of it.

## Stack

Node 20+, `@playwright/test`, TypeScript strict, ESLint, dotenv.
`yaml` and `zod` load and validate the test case file. Assertions still use Playwright's `expect` only.
HTTP calls go through Playwright's `APIRequestContext` only. No axios, no other runner or assertion library.

## Architecture

```
tests  ->  fixtures  ->  page objects / API clients  ->  Playwright
```

```
playwright.config.ts
db/data.yaml           data-driven test cases, one row per case
src/db/                models.ts (row schemas) and client.ts (loads and validates data.yaml)
src/config/env.ts      reads and validates environment variables
src/api/               AuthApi, RoomApi, BookingApi, MessageApi + request/response types;
                       AdminSession logs in again when the site ends the session
src/pages/             one class per page or panel; the only place with locators
src/data/              builders for unique rooms, guests, dates and messages
src/fixtures/test.ts   extends Playwright's test; every spec imports from here
tests/setup/           logs in once, saves storageState
tests/api/             @api
tests/ui/guest/        @ui
tests/ui/admin/        @ui
tests/network/         @ui, page.route tests
docs/DEVELOPER.md      developer documentation: fixtures, data-driven tests, how to extend the suite
docs/APP_NOTES.md      how the live app really behaves, with evidence
docs/BUGS.md           title, steps, expected, actual
ai/prompts/            the prompt for each part, in order
ai/notes/              questions, ideas, session notes, and the requirements with evidence
scripts/explore/       the scripts behind docs/APP_NOTES.md, kept so the findings can be reproduced
scripts/leftovers.mjs  finds, and with --delete removes, test data an interrupted run left on the site
scripts/check-repo.sh  finds stray files and leftovers; run by the hook in .claude/settings.json
```

- API clients return status and typed body, so negative tests can assert on both.
- Page objects expose actions and locators. Assertions live in the tests.
- Playwright projects: `setup`, `api` (no browser, runs once), `chromium`, `firefox`, `mobile-chrome` (Pixel 7).
- Guest tests run logged out. Only admin tests use the saved storageState.

## Data-driven tests

A new case is a new row in `db/data.yaml`, not new test code.

```
db/data.yaml  ->  src/db (validate)  ->  one loop in the spec  ->  one test per row
```

- Use a table when the steps are the same and only input and expected result change:
  `contactCases` (contact form validation) and `bookingCases` (invalid bookings).
- Don't use one for flows with different steps, such as guest booking, overlapping dates or the admin tests.
- Each row has an id, name, the one thing it changes, the expected result, and tags.
- A row never holds a full record or a fixed date. A builder in `src/data` supplies a valid, unique
  record, and the row changes one thing. This keeps parallel tests independent.
- Row ids are kebab-case and appear in the test title. Row tags become Playwright tags, so `--grep` works.
- Schemas are strict: an unknown key or missing field stops the run with a clear message.
- Quote every phone number. Unquoted, YAML reads it as a number and drops the leading zero.
- URLs and credentials never go in this file. They come from the environment.

## Hard rules

- Every test creates its own data with unique names and deletes it in fixture teardown, even on failure.
- Never use, edit or delete rooms, bookings or messages this suite did not create.
- Tests never depend on another test's data or order.
- Preconditions through the API, never through the UI.
- Locators: getByRole, getByLabel, getByText, getByTestId. No CSS/XPath chains. None in spec files.
- No `waitForTimeout`. Web-first assertions, `expect.poll` or `toPass` only.
- No `if (await x.isVisible())` in place of an assertion.
- URLs and credentials come from the environment, never from code.
- `test.step` in multi-step flows. Custom assertion messages where the default is unclear.
- Tags: `@smoke`, `@api`, `@ui`, `@regression`.
- A known app bug is marked with `test.fail(condition, 'BUG-xx ...')` and listed in docs/BUGS.md. Never skip silently.
- `npm run lint` and `npm run typecheck` pass before every commit.

## Environment loading

A fresh clone must pass with only:
`npm ci && npx playwright install && npx playwright test`

`.env` is git-ignored, so load `.env` first and fall back to the committed `.env.example`.
The credentials there are the practice app's published ones. Real shell or CI variables win over both.

## Cloud sandbox

Outbound traffic goes through a proxy here. If a browser fails on proxy or certificate errors, fix the
sandbox, not the repo: never commit `ignoreHTTPSErrors` or proxy settings.
