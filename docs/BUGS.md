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
