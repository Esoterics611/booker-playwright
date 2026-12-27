# Session notes

One entry per working session, newest first.

## 2026-12-25

**Done**

- Repeated the stress run. The inbox test failed 3 of 3 times on `mobile-chrome`. Another visitor's message, with a
  subject of 100 letters and no spaces, stretched the page, and the click missed. This happens only when our own
  message is also below the first screen. The test now leaves only its own message in the app's real answer, and
  passes under the same conditions. The wide page is BUG-15.
- The test for BUG-13 still passed when its mock was removed, because any failure counted as the expected one. It now
  checks that the mock was used first. Without the mock, it fails.
- After both repairs: 178 of 178 with `--workers=4 --repeat-each=3`, with no room reset during the run, and 60 of 60 in
  a fresh copy. Lint and type-check pass.

**Decided**

- `test.fail` stands as late as possible in a test, so that only the known bug counts as the expected failure.
- The test for BUG-01 still says it before it opens the page. Other tests open the same page and would turn red.

**Not done yet**

- For the author: undo each of the two repairs, watch what the test does, and put it back.

## 2026-12-24

**Done**

- Checked access from the cloud sandbox: the site, `/admin`, `/api/room` and `/ui-api/room` all return 200,
  and Chromium opens the home page.
- Compared the assignment with the build prompts and listed the conflicts in `questions.md`.
- Added `scripts/check-repo.sh` and a hook that runs it after every tool that can change files.
- Part 0: installed Chromium and Firefox and opened the site with both. Answered all items in
  `docs/APP_NOTES.md` with evidence and listed 7 bugs in `docs/BUGS.md`. All data created was deleted.
- Part 1: Playwright config with four projects, environment loading, strict TypeScript, ESLint and one smoke
  test, passing on all three browser projects. Checked that lint, a missing variable and a failing test each
  report clearly.
- Part 2: typed API clients, unique test data, the `bookingCases` table and 8 API tests. 24 of 24 passed with
  `--workers=4 --repeat-each=3`. The run before it failed 4 tests at the same moment, because the site ended
  the login sessions. `scripts/explore/reset.mjs` measures how often that happens.
- Part 3: a setup project logs in once and the other projects reuse its session. A test that throws halfway
  still has its room and booking deleted.
- Part 4: guest tests for the home page, a booking and the contact form. 91 of 91 passed on three browsers with
  `--workers=4 --repeat-each=3`.
- Part 5: admin tests for creating a room, the report and the inbox. 28 of 28 passed on three browsers, repeated
  three times.
- Part 3, continued: measured that the site ends all sessions about every 10 minutes. API calls now log in
  again on a 403. Checked by running with a dead token in the saved login.
- Part 6: an empty room list, a failed booking and a real booking checked through its response. The first two were
  shown to fail when their mock is removed or changed. The test for BUG-13 was missed; see 25 December.
- Part 7: CI with two shards and a merged report, and the README. The first CI run failed one test on Firefox
  only: the site answered in zstd, which `route.fetch()` cannot unpack. It never happened in the sandbox, because
  answers arrive there as gzip. Reproduced with a local server, then fixed by asking for gzip.
- Part 8: a fresh clone passed 60 of 60 with the assignment's exact command. The full suite passed 178 of 178 with
  `--workers=4 --repeat-each=3`. A second such run went through a room reset and lost 2 tests. CI is green
  without retries. `requirements.md` lists every requirement with its evidence. Nothing of ours is left on the site.
- Merged everything into `main` without squashing.

**Decided**

- The scripts that explore the live app are kept in `scripts/explore/`, so the findings can be reproduced.
- Four more checks on top of the 13 in the Part 0 prompt: the guest booking page, the contact form texts,
  the admin report, and how a message is marked as read.
- Playwright is pinned to 1.63.0, so every machine uses the same browser builds.
- TypeScript stays on 6.0, because typescript-eslint does not support 7 yet. Node 20.19 is the minimum, because
  ESLint 10 needs it.
- Lint fails on warnings too. The rule against `waitForTimeout` is only a warning by default.
- Fixtures were planned for Part 3 but start in Part 2, because cleanup has to run even when a test fails.
- Test data starts with `pwt-`. `scripts/leftovers.mjs` finds it, and deletes it when an interrupted run left some.
- CI has one queue per branch. With a single queue, a push to another branch cancelled a waiting run on `main`.
- The report test opens the calendar in a tall window. A normal one shows a single booking per day and hides
  the rest behind a "+N more" link, so two parallel tests could hide each other.

**Not done yet**

- For the author, Part 0: make one booking by hand with DevTools open on the Network tab, and match it to
  the tables in `docs/APP_NOTES.md`.
- For the author, Part 1: break the smoke test on purpose, open the trace, find the failure in it, and undo
  the change.
- For the author, Part 2: add one more invalid booking, such as a first name that is too short. The schema
  can't express it yet, so extend the schema too.
- For the author, Part 3: make a test throw halfway through, and check that its room is still deleted.
- For the author, Part 4: add one `contactCases` row without help. The spec file should not change.
- For the author, Part 5: explain out loud why the report test makes its own booking, although the assignment
  says "the booking made in 4(b)".
- For the author, Part 6: repeat the "prove it can fail" check for the failed booking. Let the mock in
  `tests/network/booking.spec.ts` return a success, and watch the test fail.
- For the author, Part 7: read the README line by line and fill in the time spent.
- For the author, Part 8: open every file and explain it out loud. Simplify or remove anything that is unclear.
