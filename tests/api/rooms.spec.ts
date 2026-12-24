import { bodyOf } from '../../src/api/result';
import { expect, test } from '../../src/fixtures/test';

test('a new room can be read back', { tag: ['@api', '@smoke'] }, async ({ adminApi, roomDetails }) => {
  const created = await adminApi.rooms.create(roomDetails);
  expect(created).toEqual({
    ok: true,
    status: 201,
    body: { ...roomDetails, roomid: expect.any(Number) },
  });

  const room = bodyOf(created);
  expect(await adminApi.rooms.get(room.roomid)).toEqual({ ok: true, status: 200, body: room });
});
