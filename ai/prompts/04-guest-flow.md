# 4. Guest flow

Guide time: 35 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Build Part 4 only: page objects for home and reservation, tests in tests/ui/guest tagged @ui.

(a) A room created through the API appears on the home page.
    If the home page really shows only the first 3 rooms, use two tests:
    - unmodified page: work out our room's position from the API; if it is 4th or later, mark
      test.fail with the bug ID
    - rendering: intercept the real rooms response, keep only our real room, and check its card's
      type, description, price and booking link
    Cards may not show the room name, so give the room a unique description.
(b) A guest books the room for future dates and sees the confirmation with those dates.
    Open the reservation page with the dates in its URL. Don't drag on the calendar.
    Then confirm through the API that the booking exists.
(c) Contact form validation, data-driven with the same pattern as bookingCases: add a contactCases
    table to db/data.yaml with field, value, errors and tags. One row per invalid field: name, email,
    phone, subject, message. The builder makes a valid message and the row breaks one field.
    Assert the exact error texts, that no others appear, and don't depend on their order.
(d) A valid contact message is submitted and the thank-you text shows the name and subject.
    Delete the message afterwards through the API.

Use getByLabel. Where a label isn't linked to its field, use the test ID and record the bug.
Run on all three browser projects with --workers=4 --repeat-each=3. Show the output. Commit once I approve.
```

## The author must be able to explain

- Why `expect(locator).toBeVisible()` waits and `locator.isVisible()` doesn't
- Why each locator was chosen
- Why the reservation page is opened with dates in the URL
- What `route.fetch()` does, and why the room card test is still using real data
- What `test.fail` means, and how it differs from skipping

## Hands-on for the author

Add one contactCases row without help. The spec file should not change.
