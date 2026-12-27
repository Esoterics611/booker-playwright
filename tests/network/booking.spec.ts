import type { Page } from '@playwright/test';
import { newBooking } from '../../src/data/bookings';
import { expect, test } from '../../src/fixtures/test';

const bookingUrl = '**/ui-api/booking';

/** Answers every booking with a server error, so nothing reaches the site. Returns the number of hits. */
async function failBookings(page: Page, body: unknown): Promise<() => number> {
  let hits = 0;
  await page.route(bookingUrl, async (route) => {
    hits++;
    await route.fulfill({ status: 500, json: body });
  });
  return () => hits;
}

test('a guest sees the errors when the booking fails', { tag: ['@ui', '@regression'] }, async ({
  page,
  reservationPage,
  room,
}) => {
  const hits = await failBookings(page, { errors: ['Something went wrong'] });
  const details = newBooking(room.roomid);

  await reservationPage.open(room.roomid, details.bookingdates);
  await reservationPage.reserve(details);

  await expect(reservationPage.errors).toHaveText(['Something went wrong']);
  await expect(reservationPage.confirmation).toBeHidden();
  expect(hits(), 'the mock answered the booking').toBe(1);
});

test('a guest sees an error when the server breaks', { tag: ['@ui', '@regression'] }, async ({
  page,
  reservationPage,
  room,
}) => {
  // An empty list is what the live app answers when it fails. See item 20 in docs/APP_NOTES.md.
  const hits = await failBookings(page, []);
  const details = newBooking(room.roomid);

  await reservationPage.open(room.roomid, details.bookingdates);
  await reservationPage.reserve(details);
  await expect.poll(hits, 'the mock answered the booking').toBe(1);

  // Only what follows may fail. A missing mock would have failed above.
  test.fail(true, 'BUG-13: the page crashes on the 500 that the app itself sends');
  await expect(reservationPage.errors, 'some explanation for the guest').not.toHaveCount(0);
});

test('the site books what the guest entered', { tag: ['@ui', '@smoke'] }, async ({ page, reservationPage, room }) => {
  const details = newBooking(room.roomid);
  const { email, phone, ...stored } = details;
  await reservationPage.open(room.roomid, details.bookingdates);

  // Start waiting before the click, or a fast answer could arrive unnoticed.
  const answered = page.waitForResponse(bookingUrl);
  await reservationPage.reserve(details);
  const response = await answered;

  expect(response.request().postDataJSON(), 'what the page sent').toEqual(details);
  expect(response.status()).toBe(201);
  expect(await response.json(), 'what the app stored').toEqual({ ...stored, bookingid: expect.any(Number) });
});
