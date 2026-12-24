import type { NewBooking, Stay } from '../api/types';
import type { BookingCase } from '../db/models';
import { unique } from './unique';

/** A stay that starts a number of days from today. Negative nights put checkout before checkin. */
export function futureStay({ daysAhead = 30, nights = 2 } = {}): Stay {
  const isoDate = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  return { checkin: isoDate(daysAhead), checkout: isoDate(daysAhead + nights) };
}

/** Two nights from a Tuesday next month, so the admin calendar draws the stay as one bar in one week. */
export function midweekStay(): Stay {
  const daysToTuesday = (2 - new Date().getUTCDay() + 7) % 7;
  return futureStay({ daysAhead: 28 + daysToTuesday });
}

export function newBooking(roomid: number, bookingdates = futureStay()): NewBooking {
  const lastname = unique();
  return {
    roomid,
    firstname: 'Test',
    lastname,
    depositpaid: false,
    email: `${lastname}@example.com`,
    phone: '01234567890',
    bookingdates,
  };
}

/** A valid booking with the one change that the row in db/data.yaml describes. */
export function bookingForCase(roomid: number, { remove, nights }: BookingCase): Partial<NewBooking> {
  const booking: Partial<NewBooking> = newBooking(roomid, futureStay({ nights }));
  if (remove) delete booking[remove];
  return booking;
}
