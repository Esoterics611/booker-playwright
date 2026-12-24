// Measures when the site ends login sessions and when it resets its rooms.
// Evidence for docs/APP_NOTES.md, item 19. Give the number of minutes to watch.
// Run: node --env-file=.env.example scripts/explore/reset.mjs 30
import { setTimeout as pause } from 'node:timers/promises';
import { call, openSession } from './session.mjs';

const end = Date.now() + Number(process.argv[2] ?? 30) * 60_000;
const log = (text) => console.log(`${new Date().toISOString().slice(11, 19)} ${text}`);

let session = await openSession();
let { room } = await session.createRoom('w');
log('watching one session and one room');

try {
  while (Date.now() < end) {
    await pause(10_000);
    const { status } = await call(session.api, 'GET', `/api/booking?roomid=${room.roomid}`);
    if (status === 403) {
      log('session ended');
      await session.api.dispose();
      session = await openSession();
    } else if (status !== 200) {
      log(`unexpected answer: ${status}`);
    }
    const { body } = await call(session.api, 'GET', '/api/room');
    if (body.rooms && !body.rooms.some(({ roomName }) => roomName === room.roomName)) {
      log(`rooms were reset, ids left: ${body.rooms.map(({ roomid }) => roomid)}`);
      ({ room } = await session.createRoom(`w${Date.now().toString(36)}`));
    }
  }
} finally {
  await call(session.api, 'DELETE', `/api/room/${room.roomid}`);
  log('done, room deleted');
  await session.api.dispose();
}
