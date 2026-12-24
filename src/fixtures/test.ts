import { test as base, expect, type Page } from '@playwright/test';
import { AdminSession } from '../api/AdminSession';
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
  /** The page, logged in as admin. Admin specs start it from the saved login with test.use(). */
  adminPage: Page;
  roomsPage: RoomsPage;
  reportPage: ReportPage;
  messagesPage: MessagesPage;
}

export const test = base.extend<Fixtures>({
  adminApi: async ({ playwright, baseURL }, use) => {
    const context = await playwright.request.newContext({ baseURL, storageState: authFile });
    const session = new AdminSession(context);
    await use({
      rooms: new RoomApi(session),
      bookings: new BookingApi(session),
      messages: new MessageApi(session),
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

  adminPage: async ({ page }, use) => {
    // The page and its context.request share cookies, so a new login counts for the page too.
    await new AdminSession(page.context().request).renew();
    await use(page);
  },
  roomsPage: async ({ adminPage }, use) => use(new RoomsPage(adminPage)),
  reportPage: async ({ adminPage }, use) => use(new ReportPage(adminPage)),
  messagesPage: async ({ adminPage }, use) => use(new MessagesPage(adminPage)),
});

export { expect };
