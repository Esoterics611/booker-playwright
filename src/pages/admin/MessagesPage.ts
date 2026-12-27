import type { Locator, Page } from '@playwright/test';
import type { MessageSummary } from '../../api/types';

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

  /**
   * Leaves only one message in the app's real answer. On a phone, a long subject from another visitor
   * stretches the page (BUG-15), and clicks then miss their target.
   */
  async showOnly(subject: string): Promise<void> {
    await this.page.route('**/ui-api/message', async (route) => {
      // Firefox also accepts zstd, which Playwright cannot unpack, so ask for gzip.
      const headers = { ...route.request().headers(), 'accept-encoding': 'gzip' };
      const response = await route.fetch({ headers });
      const { messages } = (await response.json()) as { messages: MessageSummary[] };
      await route.fulfill({ response, json: { messages: messages.filter((message) => message.subject === subject) } });
    });
  }

  /** Found by its subject, because its position changes when other people send messages. */
  withSubject(subject: string): Locator {
    return this.page.getByText(subject, { exact: true });
  }
}
