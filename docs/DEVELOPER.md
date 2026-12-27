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
8. [Fake server answers](#8-fake-server-answers)
9. [Known bugs in the suite](#9-known-bugs-in-the-suite)
10. [How to add something](#10-how-to-add-something)
11. [When a test fails](#11-when-a-test-fails)
12. [Configuration and CI](#12-configuration-and-ci)
13. [Known limits](#13-known-limits)

## 1. The main idea

The site under test is shared with other people, deletes all rooms every 10 minutes, and ends login sessions after
about 10 minutes. A test cannot rely on anything it finds there. This leads to five patterns that are worth knowing
before you change anything:

| Pattern | What it does | Where |
|---|---|---|
| **Cleanup by name** | A test's data is deleted even when creating it failed halfway | `src/fixtures/` |
| **One row, one test** | A new invalid input is a new row in a YAML file, not new code | `db/data.yaml` |
| **Answers, not exceptions** | API clients return every answer, so refusals are easy to test | `src/api/` |
| **A session that repairs itself** | A request that is refused logs in again and is repeated once | `AdminSession.ts` |
| **Real answer, only our record** | Pages show real data, but without the data of other people | `showOnly()` in `src/pages/` |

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
| `tests/` | Steps and checks | No locators. ESLint rejects them |
| `src/fixtures/` | Everything a test can ask for, and the cleanup | The only place that deletes data |
| `src/pages/` | One class per page or panel | The only place with locators. No checks |
| `src/api/` | One typed client per part of the API | Returns the answer, never judges it |
| `src/data/` | Builders for rooms, bookings and messages | Always valid, always unique |
| `src/db/` | The schema and loader for the YAML file | Stops the run when a row is wrong |
| `src/config/` | Environment variables | No other file reads the address or the login |

Each kind of change has one place. If a button gets a new name, one page object changes. If the API changes, one
client changes. If a rule of the hotel changes, one test or one row changes.

The tests are grouped by what they need:

| Folder | What it tests | Runs in |
|---|---|---|
| `tests/setup/` | Logs in once, before everything else | No browser |
| `tests/api/` | The REST API | No browser, once |
| `tests/ui/guest/` | The public site, logged out | Chromium, Firefox, Pixel 7 |
| `tests/ui/admin/` | The admin panel, logged in | Chromium, Firefox, Pixel 7 |
| `tests/network/` | The pages when the server misbehaves | Chromium, Firefox, Pixel 7 |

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

It has no setup, no login, no locators and no cleanup. This is what happens around it:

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

The last step of the test matters. The page shows what the page believes. The API shows what was stored.

## 4. Fixtures

A test asks for what it needs by name. Playwright builds only that, hands it over, and runs the cleanup afterwards,
also when the test fails. All fixtures are in `src/fixtures/test.ts`, and each test gets its own.

| Fixture | What the test gets | Cleanup |
|---|---|---|
| `room` | A new room, created through the API | Done by `roomDetails` |
| `roomDetails` | Unique details for a room that the test creates itself | Deletes that room, its bookings and their messages |
| `messageDetails` | Unique details for a contact message | Deletes that message |
| `adminApi` | API clients for rooms, bookings and messages, logged in as admin | Closes the connection |
| `homePage`, `contactForm`, `reservationPage` | Page objects for a guest | None needed |
| `roomsPage`, `reportPage`, `messagesPage` | Page objects for the admin panel, with a fresh session | None needed |

### Cleanup by name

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

`roomDetails` creates nothing. It only invents a name, and promises to delete whatever room has that name. `room` creates
the room and has no cleanup of its own. There are two reasons for this split:

- **The fixture does not always create the room.** In the admin test the browser creates it, through the form. That test
  asks for `roomDetails`, and gets the same cleanup.
- **Creating can fail halfway.** If the app creates the room but the answer gets lost, `room` fails before it can clean
  up. `roomDetails` is already set up by then, so its cleanup still runs, and it needs only the name.

The order of deleting is in `src/fixtures/cleanup.ts`: bookings, then the messages they caused, then the room. The app
keeps the bookings of a deleted room (BUG-06), so the room goes last. A 404 is fine, because the site may have reset.
Any other failure fails the test, so that leftovers do not go unnoticed.

One thing the cleanup cannot know: every booking also puts a message in the admin inbox, and the cleanup finds that
message through the booking. If a test deletes a booking itself, its message stays. Delete it in the test too.

### Login

The `setup` project logs in once through the API and saves the session in `.auth/admin.json`. The API clients always use
it. Browser tests are logged out, unless the spec asks for the login:

```ts
test.use({ storageState: authFile });
```

The site ends sessions during a run. `AdminSession` handles that:

```ts
const response = await this.request.fetch(path, options);
if (response.status() !== 403) return response;

bodyOf(await new AuthApi(this.request).login({ username: env.adminUsername, password: env.adminPassword }));
return this.request.fetch(path, options);
```

Repeating is safe, because a refused request did nothing. It happens once, so a real permission problem is still
visible as a second 403.

## 5. Data-driven tests

Tests with the same steps and different input are rows in `db/data.yaml`.

```mermaid
flowchart LR
  row[A row in data.yaml] --> check[models.ts and client.ts<br>check the file] --> loop[A loop in the spec<br>creates one test per row] --> builder[A builder makes valid data<br>and applies the row]
```

**The row** says what is wrong, what the app should answer, and which tags the test gets:

```yaml
booking-firstname-missing:
  name: no first name
  remove: firstname
  status: 400
  errors: ["Firstname should not be blank"]
  tags: ["@smoke", "@regression"]
```

**The schema** in `src/db/models.ts` rejects unknown keys and missing fields. A typing mistake stops the run before any
test starts:

```text
Error: db/data.yaml is not valid:
✖ Unrecognized key: "remvoe"
  → at bookingCases["booking-firstname-missing"]
```

**The loop** in `tests/api/bookings.spec.ts` creates the tests. The row id is in the title, so a failed test leads straight
to its row:

```ts
for (const [id, row] of Object.entries(data.bookingCases)) {
  test(`a booking with ${row.name} is rejected [${id}]`, { tag: ['@api', ...row.tags] }, async ({ adminApi, room }) => {
```

**The builder** in `src/data/bookings.ts` makes a complete, valid, unique booking. The row changes one thing in it. So when
the app refuses the booking, that one change is the reason.

A row never holds a full booking or a fixed date. Fixed names would collide when tests run in parallel, and fixed dates
would expire.

| Table | Used by | A row can |
|---|---|---|
| `bookingCases` | `tests/api/bookings.spec.ts` | remove the first or last name, or change the number of nights |
| `contactCases` | `tests/ui/guest/contact.spec.ts` | put one invalid value in one field of the form |

Use a table when only the input differs. When the steps differ, write a normal test.

## 6. API clients

Every call returns the same shape and never throws because of a status:

```ts
export type ApiResult<T> =
  | { ok: true; status: number; body: T }
  | { ok: false; status: number; body: ErrorBody | null };
```

A refusal is therefore a normal value, and one line checks all of it:

```ts
expect(await adminApi.bookings.create(overlapping)).toEqual({ ok: false, status: 409, body: null });
```

Checking the status alone is not enough. The tests also ask the API what is stored afterwards, because an app could
answer 409 and save the booking anyway.

For preparation steps, `bodyOf()` returns the body, or stops the test with what the app really answered:

```ts
const { booking } = bodyOf(await adminApi.bookings.create(original));
```

The types in `src/api/types.ts` describe the answers seen while building the suite. Nothing checks them at run time.

## 7. Page objects

A page object has locators and actions. It has no checks, so different tests can expect different things from the same
page. Actions have the name of what a person does:

```ts
async reserve(guest: Pick<NewBooking, 'firstname' | 'lastname' | 'email' | 'phone'>): Promise<void> {
  // The first click opens the guest form. The second one sends it.
  await this.reserveButton.click();
  await this.page.getByLabel('Firstname').fill(guest.firstname);
```

Find elements by role, label or text. Use a test ID when the page gives nothing better. Where that was not possible, a
comment names the bug in the app that prevents it.

### Real answer, only our record

The home page shows only the first 3 rooms (BUG-01), and the inbox shows everybody's messages. `showOnly()` takes the app's
real answer and leaves only our record in it:

```ts
const response = await route.fetch({ headers });
const { rooms } = (await response.json()) as { rooms: Room[] };
await route.fulfill({ response, json: { rooms: rooms.filter((room) => room.roomid === roomid) } });
```

The data on the page still comes from the app. This is a filter, not a fake.

## 8. Fake server answers

The tests in `tests/network/` use `page.route` to show how a page behaves when the server fails or has no data.

- **The pages call `/ui-api/...`, not `/api/...`.** A fake answer for the wrong address is never used, and Playwright does
  not warn.
- **So every test with a fake answer also checks that the answer was used.** `failBookings()` counts its hits for this.
- **Start waiting before the click.** `page.waitForResponse()` has no `await` on its own line, because the answer comes only
  after the next line has clicked.

Before you trust such a test, remove the fake answer once and make sure the test fails.

## 9. Known bugs in the suite

A test that hits a bug in the app stays in the suite and says what *should* happen:

```ts
await expect.poll(hits, 'the mock answered the booking').toBe(1);

// Only what follows may fail. A missing mock would have failed above.
test.fail(true, 'BUG-13: the page crashes on the 500 that the app itself sends');
await expect(reservationPage.errors, 'some explanation for the guest').not.toHaveCount(0);
```

- The test shows a ✘ and counts as passed while the bug exists.
- When the bug is fixed, the run turns red. Then remove the `test.fail` line.
- Put `test.fail` as late as possible. After it, any failure counts as the expected one.
- Describe the bug in [BUGS.md](BUGS.md) and use its number.

## 10. How to add something

### A case in a table

Add a row to `db/data.yaml`. Nothing else changes. For example, a stay of zero nights:

```yaml
booking-checkout-same-day:
  name: checkout on the day of checkin
  nights: 0
  status: 409
  errors: []
  tags: ["@regression"]
```

Put quotes around phone numbers, or YAML reads them as numbers and drops the leading zero. If a row needs a new kind of
change, extend the schema in `src/db/models.ts` and the builder in `src/data/`. The spec does not change.

### A test

Import `test` and `expect` from `src/fixtures/test`, not from Playwright. Ask for `room` if you need one. This is a complete
new test. The cleanup is already taken care of:

```ts
test('a stay can start on the day another one ends', { tag: ['@api', '@regression'] }, async ({ adminApi, room }) => {
  const first = futureStay({ daysAhead: 30, nights: 2 });
  const next = futureStay({ daysAhead: 32, nights: 2 });
  bodyOf(await adminApi.bookings.create(newBooking(room.roomid, first)));

  const second = await adminApi.bookings.create(newBooking(room.roomid, next));

  expect(second.status, 'the second stay').toBe(201);
});
```

Every test has `@api` or `@ui`, and `@smoke`, `@regression` or both. Smoke tests answer the question "does the site work at
all?".

### A page object

1. Add a class in `src/pages/`, with locators and actions.
2. Add it to the `Fixtures` interface in `src/fixtures/test.ts`.
3. Add one line for the fixture: `homePage: async ({ page }, use) => use(new HomePage(page)),`

For an admin page, use `adminPage` instead of `page`. It renews the login first.

### An API call

Add the types to `src/api/types.ts` and a method to the client. It only sends the request and returns the result:

```ts
async get(bookingid: number): Promise<ApiResult<Booking>> {
  return toResult(await this.request.fetch(`/api/booking/${bookingid}`));
}
```

If the call creates something, make sure that a fixture deletes it.

## 11. When a test fails

1. Run `npm run report`, open the test and then its trace. It shows every step, the page at that moment, and the network.
2. Look at the time. So far, the rooms always disappeared at a minute that ends in 4. If that explains the failure, run
   the test again.
3. Repeat the test in parallel: `npx playwright test -g "title" --repeat-each=10 --workers=4`.
4. Fix the cause. Do not add a fixed wait. Lint rejects `waitForTimeout`.

An interrupted run can leave data on the site. Everything the suite creates has `pwt-` in its name. This finds
it, and deletes it when you add `--delete`:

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

- A room reset during a test can fail that test. Only a private copy of the app would solve this.
- API types are not checked against the real answers.
- The phone project is desktop Chromium with the screen and touch of a Pixel 7. Safari is not covered.
- Reservations open with the dates in the address, so the calendar itself is not tested.
- The admin login form is not tested. The suite logs in through the API.

## More

- [APP_NOTES.md](APP_NOTES.md): how the app really behaves, with evidence
- [BUGS.md](BUGS.md): the bugs found in the app
- [questions.md](../ai/notes/questions.md): conflicts in the requirements, and how each was settled
