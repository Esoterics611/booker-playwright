import type { Locator, Page } from '@playwright/test';
import type { Room } from '../api/types';

export class HomePage {
  readonly heading: Locator;
  readonly roomsHeading: Locator;
  /** One per room card. */
  readonly bookingLinks: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.roomsHeading = page.getByRole('heading', { name: 'Our Rooms' });
    // Exact, because the banner has its own "Book Now" link.
    this.bookingLinks = page.getByRole('link', { name: 'Book now', exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  roomType(type: string): Locator {
    return this.page.getByRole('heading', { name: type, exact: true });
  }

  text(text: string): Locator {
    return this.page.getByText(text, { exact: true });
  }

  /**
   * Leaves only one room in the app's real answer. The page shows just the first 3 rooms (BUG-01),
   * so this is the way to see the card of a new one.
   */
  async showOnly(roomid: number): Promise<void> {
    await this.page.route('**/ui-api/room', async (route) => {
      // Firefox also accepts zstd, which Playwright cannot unpack, so ask for gzip.
      const headers = { ...route.request().headers(), 'accept-encoding': 'gzip' };
      const response = await route.fetch({ headers });
      const { rooms } = (await response.json()) as { rooms: Room[] };
      await route.fulfill({ response, json: { rooms: rooms.filter((room) => room.roomid === roomid) } });
    });
  }
}
