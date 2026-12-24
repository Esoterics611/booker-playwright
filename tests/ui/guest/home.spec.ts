import { bodyOf } from '../../../src/api/result';
import { expect, test } from '../../../src/fixtures/test';

test('home page shows its main heading', { tag: ['@ui', '@smoke'] }, async ({ homePage }) => {
  await homePage.open();

  await expect(homePage.heading).toHaveText('Welcome to Shady Meadows B&B');
});

test('a new room appears on the home page', { tag: ['@ui', '@regression'] }, async ({ adminApi, homePage, room }) => {
  const { rooms } = bodyOf(await adminApi.rooms.list());
  const position = rooms.findIndex(({ roomid }) => roomid === room.roomid) + 1;
  test.fail(position > 3, `BUG-01: the home page shows only the first 3 rooms, ours is number ${position}`);

  await homePage.open();

  await expect(homePage.text(room.description)).toBeVisible();
});

test('a room card shows the room as it was created', { tag: ['@ui', '@smoke'] }, async ({ homePage, room }) => {
  await homePage.showOnly(room.roomid);
  await homePage.open();

  await expect(homePage.bookingLinks, 'only our room is left').toHaveCount(1);
  await expect(homePage.bookingLinks).toHaveAttribute('href', new RegExp(`^/reservation/${room.roomid}\\?`));
  await expect(homePage.roomType(room.type)).toBeVisible();
  await expect(homePage.text(room.description)).toBeVisible();
  await expect(homePage.text(`£${room.roomPrice} per night`)).toBeVisible();
});
