# Developer Documentation

For developers who take over this suite. The [README](../README.md) shows how to run it. This document explains how it
is built, why it is built this way, and how to extend it.

**Contents**

1. [The main idea](#1-the-main-idea)
2. [Structure](#2-structure)
3. [One test from start to finish](#3-one-test-from-start-to-finish)
4. [Fixtures](#4-fixtures)
5. [Data-driven tests](#5-data-driven-tests)
6. [API clients](#6-api-clients)
7. [Page objects](#7-page-objects)
8. [Mocked responses](#8-mocked-responses)
9. [Known bugs in the suite](#9-known-bugs-in-the-suite)
10. [How to add something](#10-how-to-add-something)
11. [When a test fails](#11-when-a-test-fails)
12. [Configuration and CI](#12-configuration-and-ci)
13. [Known limits](#13-known-limits)

## 1. The main idea

The site under test is a public practice app. Other people use it at the same time, it deletes all rooms every 10
minutes, and it ends login sessions after about 10 minutes. So a test cannot rely on any room, booking or session that
is already there. Every test creates its own data, uses it, and deletes it afterwards.

Five patterns follow from this. They are explained in the sections below:

| Pattern | Why it exists | Where |
|---|---|---|
| **Cleanup is tied to a unique name** | Test data is deleted even when the test fails, or when creating the data fails halfway | `src/fixtures/` |
| **Invalid inputs are rows in a YAML file** | A new case can be added without writing test code | `db/data.yaml` |
| **API clients return error responses instead of throwing** | A test can check a rejected request as easily as a successful one | `src/api/` |
| **Expired sessions are renewed automatically** | A session that ends during the run does not fail the tests or the cleanup | `src/api/AdminSession.ts` |
| **Pages can be limited to our own record** | Data from other people cannot disturb a test | `showOnly()` in `src/pages/` |

## 2. Structure

```mermaid
flowchart LR
  yaml[db/data.yaml] --> schema[src/db<br>checks the rows]
  schema --> tests[tests]
  tests --> fixtures[src/fixtures]
  fixtures --> pages[src/pages]
  fixtures --> api[src/api]
  fixtures --> data[src/data]
  pages --> app[(app)]
  api --> app
```

| Folder | What is in it | Rule |
|---|---|---|
| `tests/` | The test steps and the assertions | Contains no locators. ESLint enforces this |
| `src/fixtures/` | Everything a test can ask for, and the cleanup | The only place that deletes data |
| `src/pages/` | Page objects: one class per page or panel | The only place with locators. Contains no assertions |
| `src/api/` | One typed client per part of the API | Returns the response. The test decides whether it is correct |
| `src/data/` | Functions that build rooms, bookings and messages | The data is always valid and unique |
| `src/db/` | The schema and the loader for the YAML file | An invalid row stops the run before any test starts |
| `src/config/` | Reads the environment variables | The only place that knows the site address and the login |

The layers keep changes small. When a button is renamed, only its page object changes. When the API changes, only its
client changes. When a business rule changes, only the test or the YAML row for that rule changes.

The tests are grouped by what they need:

| Folder | What it tests | Runs in |
|---|---|---|
| `tests/setup/` | Logs in once, before everything else | No browser |
| `tests/api/` | The REST API | No browser, once |
| `tests/ui/guest/` | The public site, logged out | Chromium, Firefox, Pixel 7 |
| `tests/ui/admin/` | The admin panel, logged in | Chromium, Firefox, Pixel 7 |
| `tests/network/` | How the pages react to mocked responses, and what they send | Chromium, Firefox, Pixel 7 |

## 3. One test from start to finish

This test from `tests/ui/guest/booking.spec.ts` uses every layer:

```ts
test('a guest books a room', { tag: ['@ui', '@smoke'] }, async ({ adminApi, reservationPage, room }) => {
  const details = newBooking(room.roomid);

  await test.step('reserve the room on the site', async () => {
    await reservationPage.open(room.roomid, details.bookingdates);
    await reservationPage.reserve(details);
  });

  await test.step('see the confirmation with the dates', async () => {
    await expect(reservationPage.confirmation).toBeVisible();
    await expect(reservationPage.confirmedDates(details.bookingdates)).toBeVisible();
  });

  await test.step('find the booking through the API', async () => {
    const { email, phone, ...stored } = details;
    const { bookings } = bodyOf(await adminApi.bookings.listForRoom(room.roomid));
    expect(bookings).toEqual([{ ...stored, bookingid: expect.any(Number) }]);
  });
});
```

The test itself contains no setup, no login, no locators and no cleanup. The fixtures take care of that, before and
after the test:

```mermaid
sequenceDiagram
  participant F as Fixtures
  participant T as Test
  participant B as Browser
  participant A as App
  F->>A: create a room (API)
  F->>T: room, page object, API client
  T->>B: open the page, fill in the form
  B->>A: POST /ui-api/booking
  B-->>T: "Booking Confirmed"
  T->>A: which bookings does this room have? (API)
  T->>F: finished, passed or failed
  F->>A: delete booking, message and room (API)
```

The last step of the test is important. A confirmation on the page does not prove that the booking was saved, so the
test also asks the API which bookings the room has.

## 4. Fixtures

A fixture is something a test can request by name in its function arguments. Playwright creates the requested fixtures
before the test, passes them in, and runs their cleanup afterwards, even when the test fails. Every test gets its own
instances. All fixtures are defined in `src/fixtures/test.ts`.

If you know pytest: the code before `await use(...)` is the setup and the code after it is the teardown, like `yield`.

| Fixture | What the test gets | Cleanup |
|---|---|---|
| `room` | A new room, created through the API | Handled by `roomDetails`, see below |
| `roomDetails` | Unique details for a room. The test creates the room | Deletes that room, its bookings and their messages |
| `messageDetails` | Unique details for a contact message. The test sends the message | Deletes that message |
| `adminApi` | API clients for rooms, bookings and messages, logged in as admin | Closes the request context |
| `homePage`, `contactForm`, `reservationPage` | Page objects for a guest | None needed |
| `roomsPage`, `reportPage`, `messagesPage` | Page objects for the admin panel. The login is renewed first if it has expired | None needed |

### Cleanup is tied to a unique name

```ts
// Everything after use() is teardown. It also runs when the test fails.
roomDetails: async ({ adminApi }, use) => {
  const details = newRoom();
  await use(details);
  await deleteRoomNamed(adminApi, details.roomName);
},

room: async ({ adminApi, roomDetails }, use) => {
  await use(bodyOf(await adminApi.rooms.create(roomDetails)));
},
```

`roomDetails` does not create a room. It generates a unique name, and after the test it deletes the room with that name,
if there is one. `room` uses these details to create the room, and has no cleanup code of its own. There are two reasons
for splitting this into two fixtures:

- **The room is not always created by the fixture.** The admin test creates its room in the browser, by filling in the
  form. It uses only `roomDetails`, so its room is deleted in the same way.
- **Creating a room can fail halfway.** The app may create the room while the response gets lost, for example because of
  a time-out. The `room` fixture then fails, and Playwright does not run the cleanup of a fixture that failed during its
  setup. `roomDetails` finished its setup earlier, so its cleanup still runs. It needs only the name, not the id that
  never arrived.

`src/fixtures/cleanup.ts` deletes in a fixed order: first the bookings, then the inbox messages that the app created for
those bookings, and the room last. The app does not delete the bookings of a deleted room (BUG-06), so they have to go
first. A 404 is accepted, because the site may have reset in the meantime. Any other error fails the test, so that
leftover data is noticed.

**Limitation:** the cleanup finds an inbox message through its booking. If a test deletes a booking itself, the cleanup
no longer sees that booking, and its message stays in the inbox. Such a test has to delete the message too.

### Login

The `setup` project logs in once through the API, before all other tests, and saves the session in `.auth/admin.json`. The
`adminApi` fixture always uses this session. Browser tests start logged out, because most of them act as a guest. The
admin specs load the saved session with one line:

```ts
test.use({ storageState: authFile });
```

The site can end the session in the middle of a run. `AdminSession` wraps every request of the API clients and handles
this:

```ts
const response = await this.request.fetch(path, options);
if (response.status() !== 403) return response;

bodyOf(await new AuthApi(this.request).login({ username: env.adminUsername, password: env.adminPassword }));
return this.request.fetch(path, options);
```

When a request gets a 403, `AdminSession` logs in again and repeats it once. This is safe, because the server rejected the
first request without doing anything. If the second attempt also gets a 403, that response is returned to the test, so a
real permission problem is not hidden.

## 5. Data-driven tests

When several tests have the same steps and differ only in their input, the inputs are rows in `db/data.yaml`. Each row
becomes one test.

```mermaid
flowchart LR
  row[A row in data.yaml] --> check[models.ts and client.ts<br>check the file] --> loop[A loop in the spec<br>creates one test per row] --> builder[A builder makes valid data<br>and applies the row]
```

**The row** describes the one thing that is wrong with the input, the expected response, and the tags of the test:

```yaml
booking-firstname-missing:
  name: no first name
  remove: firstname
  status: 400
  errors: ["Firstname should not be blank"]
  tags: ["@smoke", "@regression"]
```

**The schema** in `src/db/models.ts` rejects unknown keys and missing fields. If a key is misspelled, the run stops before
any test starts, with a message like this:

```text
Error: db/data.yaml is not valid:
✖ Unrecognized key: "remvoe"
  → at bookingCases["booking-firstname-missing"]
```

**The loop** in `tests/api/bookings.spec.ts` creates one test per row. The title contains the row id, so you can find the
row of a failed test quickly:

```ts
for (const [id, row] of Object.entries(data.bookingCases)) {
  test(`a booking with ${row.name} is rejected [${id}]`, { tag: ['@api', ...row.tags] }, async ({ adminApi, room }) => {
```

**The builder** in `src/data/bookings.ts` creates a complete and valid booking, and then applies the single change from the
row. So if the app rejects the booking, that change must be the reason.

A row never contains a full booking or a fixed date. With fixed names, tests that run in parallel would get in each
other's way. Fixed dates would one day be in the past.

| Table | Used by | A row can |
|---|---|---|
| `bookingCases` | `tests/api/bookings.spec.ts` | remove the first or last name, or change the number of nights |
| `contactCases` | `tests/ui/guest/contact.spec.ts` | put one invalid value in one field of the form |

Use a table only when the steps are identical. If the steps differ, write a separate test.

## 6. API clients

Every API call returns an object with the same three fields. An error status such as 409 does not throw an exception:

```ts
export type ApiResult<T> =
  | { ok: true; status: number; body: T }
  | { ok: false; status: number; body: ErrorBody | null };
```

A test can therefore check a rejected request in one line, including the status and the body:

```ts
expect(await adminApi.bookings.create(overlapping)).toEqual({ ok: false, status: 409, body: null });
```

The status alone does not prove much: an app could respond with 409 and still save the booking. So the tests for
rejected bookings also check which bookings exist afterwards.

Some calls only prepare a test and have to succeed. For those, use `bodyOf()`. It returns the body of a successful
response, and otherwise throws an error that shows the real response:

```ts
const { booking } = bodyOf(await adminApi.bookings.create(original));
```

The types in `src/api/types.ts` describe the responses that were observed while building the suite. They are not validated
at run time.

## 7. Page objects

A page object contains the locators of a page and its actions, but no assertions. The test decides what to expect, so the
same page object works for a successful and for a failed booking. An action is named after what the user does, and hides
the details:

```ts
async reserve(guest: Pick<NewBooking, 'firstname' | 'lastname' | 'email' | 'phone'>): Promise<void> {
  // The first click opens the guest form. The second one sends it.
  await this.reserveButton.click();
  await this.page.getByLabel('Firstname').fill(guest.firstname);
```

Locators use roles, labels and visible text, and a test ID where the page offers nothing better. In a few places the page
has no label at all. There a comment in the code names the bug (for example BUG-08) that makes a better locator
impossible.

### Limiting a page to our own record

The home page shows only the first 3 rooms (BUG-01), so a new room is never visible there. The admin inbox shows the
messages of all users, and a very long one can break the layout on a phone (BUG-15). `showOnly()` solves both. It
intercepts the response on its way to the browser and removes every record except ours:

```ts
const response = await route.fetch({ headers });
const { rooms } = (await response.json()) as { rooms: Room[] };
await route.fulfill({ response, json: { rooms: rooms.filter((room) => room.roomid === roomid) } });
```

The request still goes to the real server, and the record on the page is the real one. Only the other records are left
out.

## 8. Mocked responses

The tests in `tests/network/` use `page.route` to replace a response of the server. This shows how a page behaves when the
server fails or returns no data. Three things to know:

- **Use the right URL.** The pages call `/ui-api/...`, while the public API is `/api/...`. If the pattern does not match,
  the mock is never used, the page talks to the real server, and Playwright gives no warning.
- **Assert that the mock was used.** Because of that, every test with a mock also checks that its mock was called.
  `failBookings()` counts the calls for this purpose.
- **Start waiting for a response before the click that causes it.** Otherwise a fast response can arrive before the test
  is listening:

```ts
const answered = page.waitForResponse(bookingUrl);
await reservationPage.reserve(details);
const response = await answered;
```

After writing a test with a mock, remove the mock once and check that the test fails. If it still passes, it proves
nothing.

## 9. Known bugs in the suite

When the app has a bug, the test still describes the correct behavior. It is marked as an expected failure with
`test.fail`, so that the bug stays visible and does not block the run:

```ts
await expect.poll(hits, 'the mock answered the booking').toBe(1);

// Only what follows may fail. A missing mock would have failed above.
test.fail(true, 'BUG-13: the page crashes on the 500 that the app itself sends');
await expect(reservationPage.errors, 'some explanation for the guest').not.toHaveCount(0);
```

- As long as the bug exists, the list output shows a ✘ for the test, but it counts as passed.
- When the bug is fixed, the test passes unexpectedly, and Playwright reports that as a failure. Then remove the
  `test.fail` line.
- Call `test.fail` as late as possible. Every failure after that line counts as the expected one, even if it has a
  different cause.
- Describe the bug in [BUGS.md](BUGS.md) and use its number in the message.

## 10. How to add something

### A case in a table

Add a row to `db/data.yaml`. No other file changes. This example adds a stay of zero nights:

```yaml
booking-checkout-same-day:
  name: checkout on the day of checkin
  nights: 0
  status: 409
  errors: []
  tags: ["@regression"]
```

Put phone numbers in quotes. Otherwise YAML reads them as numbers and drops the leading zero. If you need a kind of change
that the rows do not support yet, extend the schema in `src/db/models.ts` and the builder in `src/data/`. The spec file
stays the same.

### A test

Import `test` and `expect` from `src/fixtures/test`, not from Playwright, because only that version has our fixtures. This
is a complete new test. It needs no cleanup code, because the `room` fixture deletes the room and both bookings:

```ts
test('a stay can start on the day another one ends', { tag: ['@api', '@regression'] }, async ({ adminApi, room }) => {
  const first = futureStay({ daysAhead: 30, nights: 2 });
  const next = futureStay({ daysAhead: 32, nights: 2 });
  bodyOf(await adminApi.bookings.create(newBooking(room.roomid, first)));

  const second = await adminApi.bookings.create(newBooking(room.roomid, next));

  expect(second.status, 'the second stay').toBe(201);
});
```

Tag every test with `@api` or `@ui`, and with `@smoke`, `@regression` or both. Smoke tests cover the few things that must
work for the site to be usable. Regression tests cover the details and the error cases.

### A page object

1. Add a class in `src/pages/`, with locators and actions.
2. Add it to the `Fixtures` interface in `src/fixtures/test.ts`.
3. Add one line for the fixture: `homePage: async ({ page }, use) => use(new HomePage(page)),`

For a page in the admin panel, use the `adminPage` fixture instead of `page`. It renews the login if it has expired.

### An API call

Add the request and response types to `src/api/types.ts`, and a method to the client. The method only sends the request
and returns the result:

```ts
async get(bookingid: number): Promise<ApiResult<Booking>> {
  return toResult(await this.request.fetch(`/api/booking/${bookingid}`));
}
```

If the call creates data on the site, make sure that a fixture deletes it.

## 11. When a test fails

1. Run `npm run report`, open the test and then its trace. It shows every step, the page at that moment, and the network.
2. Compare the time of the failure with the resets of the site. In all measurements so far, the rooms were deleted at a
   minute that ends in 4, for example 10:04 or 10:14. If that explains the failure, run the test again.
3. If the test fails only sometimes, repeat it many times in parallel: `npx playwright test -g "title" --repeat-each=10 --workers=4`.
4. Fix the cause instead of adding a longer wait. ESLint rejects `waitForTimeout`.

If a run is interrupted, its data can stay on the site. All data from this suite has `pwt-` in its name, so a script can find
it. Add `--delete` to remove what it finds, but not while tests are running:

```bash
node --env-file=.env.example scripts/leftovers.mjs
```

## 12. Configuration and CI

- **Settings:** `BASE_URL`, `ADMIN_USERNAME` and `ADMIN_PASSWORD`. The shell wins over `.env`, and `.env` wins over
  `.env.example`. A missing variable stops the run with a clear message.
- **Retries** are on in CI only. Locally, a flaky test should be noticed while it is being written.
- **Time zone:** every browser runs in UTC, so dates do not depend on the machine.
- **Before you push:** `npm run lint` and `npm run typecheck`. Lint also finds a forgotten `await`, a common cause of flaky
  tests.

CI is in `.github/workflows/e2e.yml`. It checks the code first, runs the tests on two machines, merges the results into
one report, and publishes the report of `main` on
[GitHub Pages](https://esoterics611.github.io/booker-playwright/).

## 13. Known limits

- **Resets of the site.** If the site deletes all rooms while a test is running, that test can fail. An inbox message can
  also stay behind, because the cleanup finds it through the room. Running the app in our own container would solve both.
- **API types.** The types are not validated against the real responses, so a changed field is noticed only when a test
  compares it.
- **Phone.** The `mobile-chrome` project is desktop Chromium with the screen size and touch input of a Pixel 7. It is not a
  real phone, and Safari is not covered.
- **Calendar.** The tests open the reservation page with the dates in the URL. Picking dates in the calendar is not tested.
- **Admin login form.** The suite logs in through the API, so the form itself is not tested.

## More

- [APP_NOTES.md](APP_NOTES.md): how the app really behaves, with evidence
- [BUGS.md](BUGS.md): the bugs found in the app
- [questions.md](../ai/notes/questions.md): conflicts in the requirements, and how each was settled
