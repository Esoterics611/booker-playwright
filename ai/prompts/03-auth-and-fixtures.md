# 3. Authentication and fixtures

Guide time: 25 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Build Part 3 only.

- tests/setup/auth.setup.ts: log in once through the API, save storageState. Projects that need it depend on setup.
- src/fixtures/test.ts, extending Playwright's test:
  - adminApi: API clients on a context that uses the saved storageState
  - room: creates a fresh room, hands it to the test, then deletes its bookings, any inbox messages
    they created, and the room itself. A 404 during cleanup is fine, because the shared site can reset.
  - page object fixtures, added only when a test needs them
- Move the Part 2 tests onto these fixtures. The login tests keep doing their own login.

The app's data reset may also delete login tokens. Check whether a saved token stays valid for 15 minutes
or more. Report what you find before adding any code to handle it.

Run --workers=4 --repeat-each=3, confirm no rooms of ours are left behind, show the output. Commit once I approve.
Then walk me through what happens, in order, when one test asks for `room`.
```

## The author must be able to explain

- What runs before and after `await use(...)`, compared with `yield` in a pytest fixture
- Test scope and worker scope, and which one each fixture uses
- What `storageState` contains and which tests load it
- How project dependencies make setup run first
- What happens to the room when the test fails halfway

## Hands-on for the author

Make a test throw halfway through, and check that its room is still deleted.
