import type { Locator, Page } from '@playwright/test';

/** The inbox in the admin panel. */
export class MessagesPage {
  /** The opened message. */
  readonly message: Locator;

  constructor(private readonly page: Page) {
    this.message = page.getByTestId('message');
  }

  async open(): Promise<void> {
    await this.page.goto('/admin/message');
  }

  /** Found by its subject, because its position changes when other people send messages. */
  withSubject(subject: string): Locator {
    return this.page.getByText(subject, { exact: true });
  }
}
