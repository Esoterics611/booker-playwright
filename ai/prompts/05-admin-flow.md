# 5. Admin flow

Guide time: 25 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Build Part 5 only: admin page objects, tests in tests/ui/admin using the saved storageState.

(a) Create a room through the admin UI, then verify every field through the API. Delete it afterwards.
(b) A booking is visible in the admin report. Create the room and booking through the API in this test;
    don't depend on the Part 4 test. Use a 2-night stay inside one calendar week, spread over future
    months so parallel tests don't crowd one day. Handle the calendar's "+N more" link if it appears.
(c) A contact message appears in the inbox and is marked read after opening. Create it through the API,
    find it by its unique subject, never by its position. Confirm the read state through the API too.

On the mobile project the admin menu may be collapsed: go to the page by URL.
Run on all three browser projects with --workers=4 --repeat-each=3. Show the output. Commit once I approve.
```

## The author must be able to explain

- Why the test creates through the UI and verifies through the API, and the reverse
- When `expect.poll` is needed and when a normal assertion is enough
- How the test finds its own message or booking among other people's data
- Why 5(b) makes its own booking although the assignment refers to the one from 4(b)

## Hands-on for the author

Explain out loud why 5(b) creates its own booking when the assignment says "the booking made in 4(b)".
