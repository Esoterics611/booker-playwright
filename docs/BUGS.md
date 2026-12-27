# Bugs found in the app

Found on the live site, restful-booker-platform v2.2. Each one can be reproduced with the steps below or with
the scripts in `scripts/explore/`. Tests refer to them by ID.

## BUG-01: A new room does not appear on the home page

- **Steps:** With 3 rooms on the site, create a fourth one as admin. Open the home page.
- **Expected:** The new room is listed under "Our Rooms", or there is a way to see more rooms.
- **Actual:** Only the first 3 rooms from the API are shown. Guests cannot find the fourth.

## BUG-02: A stay cannot end on the day the next one starts

- **Steps:** Book a room from 6 to 8 March. Book the same room from 4 to 6 March.
- **Expected:** 201. The first guest leaves on the morning the second one arrives.
- **Actual:** 409. The other direction, 8 to 10 March, is accepted with 201, so the rule is inconsistent.

## BUG-03: Rejected dates come with no explanation

- **Steps:** `POST /api/booking` with dates that overlap an existing stay, or with checkout before checkin.
- **Expected:** An error message in the body, as with other invalid input. Checkout before checkin is invalid
  input rather than a conflict, so 400 would fit better.
- **Actual:** 409 with an empty body in both cases. A client cannot tell the two apart.

## BUG-04: The Message label on the contact form is not linked to its field

- **Steps:** On the home page, click the label "Message", or reach the field with a screen reader.
- **Expected:** The text area gets focus and is announced as "Message".
- **Actual:** Nothing happens. The label has `for="message"`, but the field has `id="description"`.

## BUG-05: Reading a room that does not exist returns a server error

- **Steps:** Create a room, delete it, then `GET /api/room/{id}`.
- **Expected:** 404.
- **Actual:** 500 "Internal Server Error".

## BUG-06: Deleting a room leaves its bookings behind

- **Steps:** Create a room and book it. Delete the room, then `GET /api/booking/{id}`.
- **Expected:** The booking is deleted too, or the room cannot be deleted while it has bookings.
- **Actual:** The room is deleted with 202. The booking is still returned with 200 and points to a missing room.

## BUG-07: Guest messages can be read without logging in

- **Steps:** Without logging in, `GET /api/message`, then `GET /api/message/{id}` with an id from the list.
- **Expected:** 401 or 403, as with `GET /api/booking`.
- **Actual:** 200 with the sender's name, email address, phone number and message.

## BUG-08: The fields for a new room have no labels

- **Steps:** Open `/admin/rooms` with a screen reader and move through the form that adds a room.
- **Expected:** Each field is announced by name.
- **Actual:** The room name, type, accessible and price fields have no label. Only the checkboxes do.

## BUG-09: An opened message still looks unread

- **Steps:** Open an unread message in the admin inbox and close it.
- **Expected:** The message is no longer bold.
- **Actual:** It stays bold until the page is loaded again, although the API already returns it as read.

## BUG-10: Every room photo is described as "Single Room"

- **Steps:** On the home page, read the alternative text of the photos of the Double and the Suite.
- **Expected:** Each text matches its room.
- **Actual:** All of them say "Single Room".

## BUG-11: Contact form errors are not announced

- **Steps:** Submit the empty contact form with a screen reader running.
- **Expected:** The errors are announced, as on the booking form, where they have `role="alert"`.
- **Actual:** The errors have no role, so nothing is announced.

## BUG-12: Booking form errors do not say which field they are about

- **Steps:** Open a reservation page, click "Reserve Now", leave the form empty and click it again.
- **Expected:** Each error names its field, as on the contact form.
- **Actual:** The list includes "must not be empty" twice and "size must be between 3 and 18", with no field name.

## BUG-13: The booking page crashes when the server fails

- **Steps:** Make `POST /ui-api/booking` answer with status 500 and the body `[]`, which is what the app sends
  on a server error. It does so for broken JSON, for example. Book a room.
- **Expected:** An error message. The form and what the guest typed are kept, so they can try again.
- **Actual:** The whole page is replaced by "This page couldn't load". The guest does not learn whether the
  room was booked. The console shows "Cannot read properties of undefined (reading 'length')".

## BUG-14: The home page says nothing when there are no rooms

- **Steps:** Open the home page while the site has no rooms.
- **Expected:** A message, such as "No rooms available".
- **Actual:** The heading "Our Rooms" and its introduction, followed by nothing.

## BUG-15: One long word makes the admin inbox wider than a phone screen

- **Steps:** Send a message with a subject of 100 letters and no spaces. Open `/admin/message` on a phone.
- **Expected:** The subject wraps or is cut off, and the page fits the screen.
- **Actual:** On a screen 412 pixels wide, the page becomes 941 pixels wide.
