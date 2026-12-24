import type { Locator, Page } from '@playwright/test';
import type { NewMessage } from '../api/types';

/** The contact form on the home page. */
export class ContactForm {
  readonly errors: Locator;
  private readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    // The smallest box around the whole form. Its only paragraphs are the errors.
    this.errors = page
      .locator('div')
      .filter({ has: page.getByLabel('Name', { exact: true }) })
      .filter({ has: this.submitButton })
      .last()
      .getByRole('paragraph');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async send(message: NewMessage): Promise<void> {
    await this.page.getByLabel('Name', { exact: true }).fill(message.name);
    await this.page.getByLabel('Email', { exact: true }).fill(message.email);
    await this.page.getByLabel('Phone', { exact: true }).fill(message.phone);
    await this.page.getByLabel('Subject', { exact: true }).fill(message.subject);
    // BUG-04: the Message label is not linked to its field.
    await this.page.getByTestId('ContactDescription').fill(message.description);
    await this.submitButton.click();
  }

  thanksTo(name: string): Locator {
    return this.page.getByRole('heading', { name: `Thanks for getting in touch ${name}!` });
  }

  subjectOfThanks(subject: string): Locator {
    return this.page.getByText(subject, { exact: true });
  }
}
