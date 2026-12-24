import { bodyOf } from '../../../src/api/result';
import { newBooking } from '../../../src/data/bookings';
import { expect, test } from '../../../src/fixtures/test';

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
