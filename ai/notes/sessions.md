# Session notes

One entry per working session, newest first.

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

**Decided**

- The scripts that explore the live app are kept in `scripts/explore/`, so the findings can be reproduced.
- Four more checks on top of the 13 in the Part 0 prompt: the guest booking page, the contact form texts,
  the admin report, and how a message is marked as read.

- Playwright is pinned to 1.63.0, so every machine uses the same browser builds.
- TypeScript stays on 6.0, because typescript-eslint does not support 7 yet. Node 20.19 is the minimum, because
  ESLint 10 needs it.
- Lint fails on warnings too. The rule against `waitForTimeout` is only a warning by default.

**Not done yet**

- For the author, Part 0: make one booking by hand with DevTools open on the Network tab, and match it to
  the tables in `docs/APP_NOTES.md`.
- For the author, Part 1: break the smoke test on purpose, open the trace, find the failure in it, and undo
  the change.
