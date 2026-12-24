# Session notes

One entry per working session, newest first.

## 2026-12-24: Part 0, preparation

**Done**

- Checked access from the cloud sandbox: the site, `/admin`, `/api/room` and `/ui-api/room` all return 200,
  and Chromium opens the home page.
- Compared the assignment with the build prompts and listed the conflicts in `questions.md`.
- Added `scripts/check-repo.sh` and a hook that runs it after every tool that can change files.

**Decided**

- The scripts that explore the live app are kept in `scripts/explore/`, so the findings can be reproduced.
- Four more checks on top of the 13 in the Part 0 prompt: the guest booking page, the contact form texts,
  the admin report, and how a message is marked as read.

**Not done yet**

- The Firefox install. Its download host answers, but the install has not been run.
- The checks against the live app.
