import { expect, test } from '../../../src/fixtures/test';
import { HomePage } from '../../../src/pages/HomePage';

test('home page shows its main heading', { tag: ['@smoke', '@ui'] }, async ({ page }) => {
  const home = new HomePage(page);

  await home.open();

  await expect(home.heading).toHaveText('Welcome to Shady Meadows B&B');
});
