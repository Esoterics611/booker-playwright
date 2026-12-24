import type { Locator, Page } from '@playwright/test';

/** The calendar with every booking, in the admin panel. */
export class ReportPage {
  constructor(private readonly page: Page) {}

  /** Opens the calendar on the month of this day (YYYY-MM-DD). */
  async open(day: string): Promise<void> {
    // The calendar grows with the window. In a normal one it shows a single booking per day and hides
    // the others behind a "+N more" link.
    const width = this.page.viewportSize()?.width ?? 1280;
    await this.page.setViewportSize({ width, height: 3000 });

    await this.page.goto('/admin/report');
    const today = new Date();
    const target = new Date(day);
    const months =
      (target.getUTCFullYear() - today.getUTCFullYear()) * 12 + target.getUTCMonth() - today.getUTCMonth();
    for (let month = 0; month < months; month++) {
      await this.page.getByRole('button', { name: 'Next' }).click();
    }
  }

  booking(guest: { firstname: string; lastname: string }, roomName: string): Locator {
    return this.page.getByText(`${guest.firstname} ${guest.lastname} - Room: ${roomName}`, { exact: true });
  }
}
