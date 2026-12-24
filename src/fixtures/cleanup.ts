import { type ApiResult, bodyOf } from '../api/result';
import type { NewMessage } from '../api/types';
import type { AdminApi } from './test';

/** The shared site can reset at any time, so data that is already gone is fine. Anything else is not. */
function assertGone(what: string, { ok, status }: ApiResult<null>): void {
  if (!ok && status !== 404) {
    throw new Error(`Cleanup could not delete ${what}: the app answered ${status}`);
  }
}

/**
 * Deletes the room with this name, if there is one, with everything that belongs to it.
 * The app keeps the bookings of a deleted room (BUG-06), so they go first.
 */
export async function deleteRoomNamed({ rooms, bookings, messages }: AdminApi, roomName: string): Promise<void> {
  const room = bodyOf(await rooms.list()).rooms.find((candidate) => candidate.roomName === roomName);
  if (!room) return;

  const stays = bodyOf(await bookings.listForRoom(room.roomid)).bookings;
  for (const { bookingid } of stays) {
    assertGone(`booking ${bookingid}`, await bookings.delete(bookingid));
  }

  // Each booking also puts a message in the admin inbox, under the guest's name.
  const guests = stays.map(({ firstname, lastname }) => `${firstname} ${lastname}`);
  const inbox = bodyOf(await messages.list()).messages;
  for (const { id } of inbox.filter(({ name }) => guests.includes(name))) {
    assertGone(`message ${id}`, await messages.delete(id));
  }

  assertGone(`room ${room.roomid}`, await rooms.delete(room.roomid));
}

/** Deletes this message, if it was sent. */
export async function deleteMessage({ messages }: AdminApi, sent: NewMessage): Promise<void> {
  const inbox = bodyOf(await messages.list()).messages;
  // Either one is enough: a test may have left the other blank.
  for (const { id } of inbox.filter(({ name, subject }) => name === sent.name || subject === sent.subject)) {
    assertGone(`message ${id}`, await messages.delete(id));
  }
}
