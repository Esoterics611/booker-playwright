# How the live app behaves

Checked on 24 December 2026 against restful-booker-platform v2.2 on the live site. The expectations come from the
assignment and the app's public source code. To check again:

```bash
node --env-file=.env.example scripts/explore/api.mjs
```

```bash
node --env-file=.env.example scripts/explore/pages.mjs
```

```bash
node --env-file=.env.example scripts/explore/admin.mjs
```

```bash
node --env-file=.env.example scripts/explore/failures.mjs
```

```bash
node --env-file=.env.example scripts/explore/reset.mjs 30
```

The scripts create their own data and delete it at the end.

## Findings

| # | Item | Expected | What really happens | Evidence |
|---|---|---|---|---|
| 1 | Login | A token in the body, a cookie, or both | Cookie only | `POST /api/auth/login`: 200, empty body, `set-cookie: token=...; Path=/`. Wrong password: 403, empty body |
| 2 | Create room | 201, maybe without `roomid` | 201 with the full room, `roomid` included | `{"roomid":4,"roomName":"...","roomPrice":111,...}`. Reading it back returns the same fields |
| 3 | Create booking | 201 | 201, with the booking nested | `{"bookingid":5,"booking":{"bookingid":5,"roomid":4,"firstname":"...","bookingdates":{...}}}` |
| 4 | Overlapping booking | 409 | 409 with an empty body | Same for a stay that starts during, ends during, matches or surrounds the existing one. BUG-03 |
| 5 | Checkout before checkin | 409 or 400 | 409 with an empty body | Same when checkout is on the checkin day. BUG-03 |
| 6 | Missing firstname | 400 with `fieldErrors` | As expected | `"fieldErrors":["Firstname should not be blank"]`. The other keys are `error`, `errorCode` and `errorMessage` |
| 7 | Back-to-back stays | Accepted | Accepted in one direction only | Existing stay 6 to 8 March: checking in on the 8th gives 201, checking out on the 6th gives 409. BUG-02 |
| 8 | URLs | Pages call `/ui-api`, REST is `/api` | True for rooms, bookings, messages and reports | See the list below. The room list is fetched by the browser, so `page.route` can mock it |
| 9 | Rooms on the home page | Only the first 3 | True | The API returned 4 rooms with ours last. The page showed 3 cards, ours not among them. BUG-01 |
| 10 | Booking creates an inbox message | Yes, with an email and phone | True | Subject "You have a new booking!", with the guest's name and the dates |
| 11 | Deleting a room deletes its bookings | Unknown | It doesn't | Room deleted with 202, its booking still returned with 200. BUG-06 |
| 12 | Message label on the contact form | Linked to its textarea | Not linked | `label for="message"`, but the textarea has `id="description"`. BUG-04 |
| 13 | Empty contact form | Fixed list of errors | 400 with 8 errors, in changing order | 10 submissions gave 8 different orders. Compare them without order |
| 14 | Guest booking | Dates in the URL work | True | `/reservation/{id}?checkin=...&checkout=...`, then "Booking Confirmed" and "2028-07-03 - 2028-07-05" |
| 15 | Contact form, one invalid field | One error each | One or two | See the table below |
| 16 | Admin report | Booking on the calendar | True | Shown as "Firstname Lastname - Room: name", on the current month. A window 720 high shows one booking per day and "+6 more" for seven. A window 3000 high shows all seven |
| 17 | Marking a message as read | Unknown | Opening it is enough | `PUT /ui-api/message/{id}/read`, then the API returns `"read":true`. Unread messages are bold, and stay bold until the page is loaded again. BUG-09 |
| 18 | Reading without login | Refused | Bookings are refused, messages are not | `GET /api/booking?roomid=1`: 403. `GET /api/message/{id}`: 200 with name, email and phone. BUG-07 |
| 19 | Data resets | "Periodically" | Every 10 minutes, in two steps | Sessions ended at 18:23:21 and 18:33:20. Rooms went back to the first 3 at 18:14:25, 18:24:23 and 18:34:23, and new ids start from 4 again. An ended session gets 403 from most endpoints and 500 from `/api/report` |
| 20 | Failed booking | The guest sees an error | Only if the answer has an `errors` list | The app itself answers a server error with 500 and `[]`. The page then crashes: "This page couldn't load". BUG-13 |
| 21 | No rooms | The page still works, maybe with a message | It works, without a message | "Our Rooms" and its introduction, then nothing. BUG-14 |

## Calls the pages make

| Page | Calls |
|---|---|
| Home | `GET /ui-api/room`, `GET /ui-api/branding`, `POST /ui-api/message` |
| Reservation | `GET /ui-api/room/{id}`, `GET /ui-api/report/room/{id}`, `POST /ui-api/booking` |
| Admin, every page | `POST /ui-api/auth/validate`, `GET /ui-api/message/count` |
| Admin report | `GET /ui-api/report` |
| Admin messages | `GET /ui-api/message`, `GET /ui-api/message/{id}`, `PUT /ui-api/message/{id}/read` |

The two sides don't always answer alike. `POST /api/booking` nests the result under `booking`, while
`POST /ui-api/booking` returns the booking fields at the top level.

## Validation errors

Booking, through the API:

| Input | `fieldErrors` |
|---|---|
| No firstname | `Firstname should not be blank` |
| No lastname | `Lastname should not be blank` |
| Firstname "Al" | `size must be between 3 and 18` |
| Email "not-an-email" | `must be a well-formed email address` |
| Phone "123" | `size must be between 11 and 21` |

Contact form, as shown on the page:

| Field | Empty | Invalid |
|---|---|---|
| Name | `Name may not be blank` | |
| Email | `Email may not be blank` | "not-an-email": `must be a well-formed email address` |
| Phone | `Phone may not be blank`, `Phone must be between 11 and 21 characters.` | "123": `Phone must be between 11 and 21 characters.` |
| Subject | `Subject may not be blank`, `Subject must be between 5 and 100 characters.` | "Hey": `Subject must be between 5 and 100 characters.` |
| Message | `Message may not be blank`, `Message must be between 20 and 2000 characters.` | "Too short": `Message must be between 20 and 2000 characters.` |

A valid message shows "Thanks for getting in touch {name}!", "We'll get back to you about", the subject, and
"as soon as possible."
