# 0. Learn the app first

Guide time: 10 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Read CLAUDE.md. Don't write any tests yet.

Check that this sandbox can reach https://automationintesting.online and that
`npx playwright install chromium firefox` works. If either is blocked, stop and tell me.

Then learn how the LIVE app behaves, using a throwaway script outside the repo. Create your own
uniquely named room, booking and message, and delete them at the end. Touch nothing else.

The items below come from reading the app's public source code
(github.com/mwinteringham/restful-booker-platform). The live site may differ, so check each one:

1. Login: which endpoint sets the token cookie, and is there a token in the body?
2. Create room: status, and does the response include roomid?
3. Create booking: success status and body shape.
4. Overlapping booking: 409? Is there any error body?
5. Checkout before checkin: 409 or 400? Any error body?
6. Missing firstname: 400 with a fieldErrors list?
7. Back-to-back bookings, where one checks in on the day the other checks out: accepted or rejected?
8. The browser calls /ui-api/..., while the REST API is /api/... True for rooms, bookings, messages and reports?
9. Does the home page show only the first 3 rooms the API returns?
10. Does a booking with an email and phone also create a message in the admin inbox?
11. Does deleting a room also delete its bookings?
12. Is the contact form's Message label linked to its textarea?
13. What exactly appears when the contact form is submitted empty? Is the order of errors stable?

Write docs/APP_NOTES.md: a table with item, what I expected, what really happened, evidence.
Commit it once I approve. Then list what surprised you.
```

## The author must be able to explain

- Which URLs the browser calls and which ones the REST API exposes
- How login works, and where the token lives
- Every place where the live app differs from what the assignment assumes

## Hands-on for the author

Open the site with DevTools on the Network tab, make one booking by hand, and match what you see to the table.
