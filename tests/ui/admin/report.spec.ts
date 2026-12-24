import { bodyOf } from '../../../src/api/result';
import { authFile } from '../../../src/config/auth';
import { midweekStay, newBooking } from '../../../src/data/bookings';
import { expect, test } from '../../../src/fixtures/test';

test.use({ storageState: authFile });

test('a booking shows in the report', { tag: ['@ui', '@regression'] }, async ({ adminApi, reportPage, room }) => {
  const booking = newBooking(room.roomid, midweekStay());
  bodyOf(await adminApi.bookings.create(booking));

  await reportPage.open(booking.bookingdates.checkin);

  await expect(reportPage.booking(booking, room.roomName)).toBeVisible();
});
