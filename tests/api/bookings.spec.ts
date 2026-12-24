import { bodyOf } from '../../src/api/result';
import { bookingForCase, futureStay, newBooking } from '../../src/data/bookings';
import { data } from '../../src/db/client';
import { expect, test } from '../../src/fixtures/test';

test('a new booking can be read back', { tag: ['@api', '@smoke'] }, async ({ adminApi, room }) => {
  const details = newBooking(room.roomid);
  // The app stores the email and phone but does not return them.
  const { email, phone, ...stored } = details;

  const created = await adminApi.bookings.create(details);
  expect(created).toEqual({
    ok: true,
    status: 201,
    body: { bookingid: expect.any(Number), booking: { ...stored, bookingid: expect.any(Number) } },
  });

  const { bookingid, booking } = bodyOf(created);
  expect(await adminApi.bookings.get(bookingid)).toEqual({ ok: true, status: 200, body: booking });
});

test('overlapping dates are rejected', { tag: ['@api', '@regression'] }, async ({ adminApi, room }) => {
  const original = newBooking(room.roomid, futureStay({ daysAhead: 30, nights: 2 }));
  const { booking } = bodyOf(await adminApi.bookings.create(original));

  const overlapping = newBooking(room.roomid, futureStay({ daysAhead: 31, nights: 2 }));
  // BUG-03: the app gives no reason, so there is no error to check.
  expect(await adminApi.bookings.create(overlapping)).toEqual({ ok: false, status: 409, body: null });

  const { bookings } = bodyOf(await adminApi.bookings.listForRoom(room.roomid));
  expect(bookings, 'only the original booking, unchanged').toEqual([booking]);
});

for (const [id, row] of Object.entries(data.bookingCases)) {
  const body = row.errors.length > 0 ? expect.objectContaining({ fieldErrors: row.errors }) : null;

  test(`a booking with ${row.name} is rejected [${id}]`, { tag: ['@api', ...row.tags] }, async ({ adminApi, room }) => {
    const result = await adminApi.bookings.create(bookingForCase(room.roomid, row));

    expect(result).toEqual({ ok: false, status: row.status, body });
    const { bookings } = bodyOf(await adminApi.bookings.listForRoom(room.roomid));
    expect(bookings, 'nothing was booked').toEqual([]);
  });
}
