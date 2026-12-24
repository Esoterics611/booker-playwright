import { bodyOf } from '../../../src/api/result';
import { authFile } from '../../../src/config/auth';
import { expect, test } from '../../../src/fixtures/test';

test.use({ storageState: authFile });

test('an admin creates a room', { tag: ['@ui', '@smoke'] }, async ({ adminApi, roomDetails, roomsPage }) => {
  await test.step('create the room in the admin panel', async () => {
    await roomsPage.open();
    await roomsPage.create(roomDetails);
    await expect(roomsPage.roomNamed(roomDetails.roomName)).toBeVisible();
  });

  await test.step('check every field through the API', async () => {
    const { rooms } = bodyOf(await adminApi.rooms.list());
    expect(rooms.find(({ roomName }) => roomName === roomDetails.roomName)).toEqual({
      ...roomDetails,
      roomid: expect.any(Number),
      description: expect.any(String),
      image: expect.any(String),
    });
  });
});
