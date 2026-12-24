import { test as base, expect } from '@playwright/test';
import { BookingApi } from '../api/BookingApi';
import { MessageApi } from '../api/MessageApi';
import { bodyOf } from '../api/result';
import { RoomApi } from '../api/RoomApi';
import type { NewMessage, NewRoom, Room } from '../api/types';
import { authFile } from '../config/auth';
import { newMessage } from '../data/messages';
import { newRoom } from '../data/rooms';
import { MessagesPage } from '../pages/admin/MessagesPage';
import { ReportPage } from '../pages/admin/ReportPage';
import { RoomsPage } from '../pages/admin/RoomsPage';
import { ContactForm } from '../pages/ContactForm';
import { HomePage } from '../pages/HomePage';
import { ReservationPage } from '../pages/ReservationPage';
import { deleteMessage, deleteRoomNamed } from './cleanup';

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
  /** Details for a contact message that the test sends itself. */
  messageDetails: NewMessage;
  homePage: HomePage;
  reservationPage: ReservationPage;
  contactForm: ContactForm;
  roomsPage: RoomsPage;
  reportPage: ReportPage;
  messagesPage: MessagesPage;
}

export const test = base.extend<Fixtures>({
  adminApi: async ({ playwright, baseURL }, use) => {
    const context = await playwright.request.newContext({ baseURL, storageState: authFile });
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

  messageDetails: async ({ adminApi }, use) => {
    const details = newMessage();
    await use(details);
    await deleteMessage(adminApi, details);
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  reservationPage: async ({ page }, use) => use(new ReservationPage(page)),
  contactForm: async ({ page }, use) => use(new ContactForm(page)),
  roomsPage: async ({ page }, use) => use(new RoomsPage(page)),
  reportPage: async ({ page }, use) => use(new ReportPage(page)),
  messagesPage: async ({ page }, use) => use(new MessagesPage(page)),
});

export { expect };
