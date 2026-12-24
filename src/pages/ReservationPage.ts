import type { Locator, Page } from '@playwright/test';
import type { NewBooking, Stay } from '../api/types';

export class ReservationPage {
  readonly confirmation: Locator;
  readonly errors: Locator;
  private readonly reserveButton: Locator;

  constructor(private readonly page: Page) {
    this.confirmation = page.getByRole('heading', { name: 'Booking Confirmed' });
    this.errors = page.getByRole('alert').getByRole('listitem');
    this.reserveButton = page.getByRole('button', { name: 'Reserve Now' });
  }

  /** The page takes its dates from the URL, which avoids dragging across the calendar. */
  async open(roomid: number, { checkin, checkout }: Stay): Promise<void> {
    await this.page.goto(`/reservation/${roomid}?checkin=${checkin}&checkout=${checkout}`);
  }

  async reserve(guest: Pick<NewBooking, 'firstname' | 'lastname' | 'email' | 'phone'>): Promise<void> {
    // The first click opens the guest form. The second one sends it.
    await this.reserveButton.click();
    await this.page.getByLabel('Firstname').fill(guest.firstname);
    await this.page.getByLabel('Lastname').fill(guest.lastname);
    await this.page.getByLabel('Email').fill(guest.email);
    await this.page.getByLabel('Phone').fill(guest.phone);
    await this.reserveButton.click();
  }

  confirmedDates({ checkin, checkout }: Stay): Locator {
    return this.page.getByText(`${checkin} - ${checkout}`, { exact: true });
  }
}
