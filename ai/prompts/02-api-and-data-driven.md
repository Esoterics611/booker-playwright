# 2. API layer and tests

Guide time: 40 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Build Part 2 only, using docs/APP_NOTES.md for real status codes and shapes.

- src/api: AuthApi, RoomApi, BookingApi on APIRequestContext, with typed requests and responses.
  Methods return status and body, so negative tests can assert both.
- src/data: builders for a unique room, a unique guest and a future date range. Respect the app's field limits.
- tests/api, tagged @api:
  1. admin login returns a token or cookie; wrong password is rejected
  2. create a room, read it back, compare the fields
  3. create a booking for that room, read it back
  4. overlapping dates are rejected AND the original booking is unchanged
  5. invalid data, data-driven as described in CLAUDE.md

For test 5, create db/data.yaml with a bookingCases table, and src/db/models.ts and client.ts to load
and validate it (yaml + strict zod schemas, types inferred from the schemas). Rows look like this:

  bookingCases:
    booking-firstname-missing:
      name: "missing first name"
      remove: firstname
      status: 400
      errors: ["Firstname should not be blank"]
      tags: ["@smoke", "@regression"]
    booking-checkout-before-checkin:
      name: "checkout before checkin"
      nights: -1
      status: 409
      errors: []
      tags: ["@regression"]

Add missing lastname too. Take statuses and texts from docs/APP_NOTES.md, not from this example.
The spec is one loop that creates one test per row, with the row id in the title and its tags applied.
Then misspell a key in the YAML, show me that the run stops with a clear message, and restore it.

Assert status and body. The assignment expects an error with each 4xx. Where the app returns an empty
body, assert what it really does and record the gap in docs/BUGS.md.
Clean up in a way that still runs when a test fails. Delete bookings before their room.

Run the api project with --workers=4 --repeat-each=3. Show the output. Commit once I approve.
```

## The author must be able to explain

- What `APIRequestContext` is and how it differs from a browser page
- Why the clients return status and body instead of throwing
- That TypeScript types disappear at run time, and what zod adds
- The path of one row: YAML, schema, loop, test
- Why checking the status alone is not enough

## Hands-on for the author

Add one more invalid case yourself, for example a firstname that is too short. If the schema
can't express it yet, extend the schema yourself. That is the change you should be able to do live.
