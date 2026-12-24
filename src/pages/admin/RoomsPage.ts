import type { Locator, Page } from '@playwright/test';
import type { NewRoom } from '../../api/types';

/** The room list in the admin panel, with the form that adds a room. */
export class RoomsPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/admin/rooms');
  }

  /** The form has no fields for the description and image. The app fills those in. */
  async create(room: NewRoom): Promise<void> {
    await this.page.getByTestId('roomName').fill(room.roomName);
    // BUG-08: these fields have no labels, so they are found by what they contain.
    await this.dropdownWith('Single').selectOption(room.type);
    await this.dropdownWith('true').selectOption(String(room.accessible));
    await this.page.getByRole('textbox').last().fill(String(room.roomPrice));
    for (const feature of room.features) {
      await this.page.getByRole('checkbox', { name: feature }).check();
    }
    await this.page.getByRole('button', { name: 'Create' }).click();
  }

  roomNamed(roomName: string): Locator {
    return this.page.getByText(roomName, { exact: true });
  }

  private dropdownWith(option: string): Locator {
    return this.page
      .getByRole('combobox')
      .filter({ has: this.page.getByRole('option', { name: option, exact: true }) });
  }
}
