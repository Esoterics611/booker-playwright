# 6. Network control

Guide time: 20 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Build Part 6 only, in tests/network. First confirm which URLs the browser really calls.

(a) Mock the rooms response as an empty list. The page still works and shows no room cards.
    Say whether the user gets any "no rooms" message; if not, record it.
(b) Force a 500 on booking submission.
    - with an errors list in the body: the user sees that error and no confirmation
    - with the body the app's own server sends on a 500: check what the user sees. If the page
      crashes or stays silent, mark test.fail with the bug ID and record it.
(c) Use waitForResponse on a real booking submission. Start waiting before the click. Assert the
    status and the payload against what the guest entered.

Every mocked test must also assert that its mock was hit.
Then prove each test can fail: temporarily return a success from the mock in (b), remove the mock in (a),
and show me both failing. Restore them and run everything. Commit once I approve.
```

## The author must be able to explain

- How `page.route` matches a request, and what happens when it doesn't match
- Why `waitForResponse` starts before the click
- How each test proves that its mock was used
- What the user really sees after a failed booking

## Hands-on for the author

Repeat the "prove it can fail" check yourself for 6(b).
