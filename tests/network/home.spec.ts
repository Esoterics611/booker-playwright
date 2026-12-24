import { expect, test } from '../../src/fixtures/test';

test('home page copes with an empty room list', { tag: ['@ui', '@regression'] }, async ({ page, homePage }) => {
  await page.route('**/ui-api/room', (route) => route.fulfill({ json: { rooms: [] } }));

  // Without this wait, "no rooms" would also be true while the page is still loading.
  const answered = page.waitForResponse('**/ui-api/room');
  await homePage.open();
  expect(await (await answered).json(), 'the page got the mocked list').toEqual({ rooms: [] });

  await expect(homePage.heading).toBeVisible();
  // BUG-14: the section stays empty, with no message for the guest.
  await expect(homePage.roomsHeading).toBeVisible();
  await expect(homePage.bookingLinks).toHaveCount(0);
});
