import { test as base, expect } from '@playwright/test';
import { AuthApi } from '../api/AuthApi';
import { BookingApi } from '../api/BookingApi';
import { MessageApi } from '../api/MessageApi';
import { bodyOf } from '../api/result';
import { RoomApi } from '../api/RoomApi';
import type { NewRoom, Room } from '../api/types';
import { env } from '../config/env';
import { newRoom } from '../data/rooms';
import { deleteRoomNamed } from './cleanup';

/** API clients that are logged in as admin. */
export interface AdminApi {
  rooms: RoomApi;
  bookings: BookingApi;
  messages: MessageApi;
}

interface Fixtures {
  adminApi: AdminApi;
  /** Details for a room that the test creates itself. */
  roomDetails: NewRoom;
  /** A fresh room, ready to use. */
  room: Room;
}

export const test = base.extend<Fixtures>({
  adminApi: async ({ playwright, baseURL }, use) => {
    const context = await playwright.request.newContext({ baseURL });
    bodyOf(await new AuthApi(context).login({ username: env.adminUsername, password: env.adminPassword }));
    await use({
      rooms: new RoomApi(context),
      bookings: new BookingApi(context),
      messages: new MessageApi(context),
    });
    await context.dispose();
  },

  // Everything after use() is teardown. It also runs when the test fails.
  roomDetails: async ({ adminApi }, use) => {
    const details = newRoom();
    await use(details);
    await deleteRoomNamed(adminApi, details.roomName);
  },

  room: async ({ adminApi, roomDetails }, use) => {
    await use(bodyOf(await adminApi.rooms.create(roomDetails)));
  },
});

export { expect };
