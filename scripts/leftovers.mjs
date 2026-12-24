// Finds test data that an interrupted run left on the live site, by the suite's own name prefix.
// Look only:  node --env-file=.env.example scripts/leftovers.mjs
// Delete it:  node --env-file=.env.example scripts/leftovers.mjs --delete
// Don't delete while tests are running: it would take their data away.
import { request } from '@playwright/test';

const { BASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
const api = await request.newContext({ baseURL: BASE_URL });
await api.post('/api/auth/login', { data: { username: ADMIN_USERNAME, password: ADMIN_PASSWORD } });

async function send(method, path) {
  const response = await api.fetch(path, { method });
  if (!response.ok()) throw new Error(`${method} ${path} answered ${response.status()}`);
  return response;
}

// Every name the suite creates starts with this prefix. See src/data/unique.ts.
const ours = (records) => records.filter((record) => JSON.stringify(record).includes('pwt-'));
const read = async (path) => (await send('GET', path)).json();

async function find() {
  return {
    rooms: ours((await read('/api/room')).rooms),
    messages: ours((await read('/api/message')).messages),
    // The report also shows bookings whose room is already gone (BUG-06).
    bookings: ours((await read('/api/report')).report),
  };
}

let found = await find();
if (process.argv.includes('--delete')) {
  for (const { roomid } of found.rooms) {
    const { bookings } = await read(`/api/booking?roomid=${roomid}`);
    for (const { bookingid } of bookings) await send('DELETE', `/api/booking/${bookingid}`);
    await send('DELETE', `/api/room/${roomid}`);
  }
  for (const { id } of found.messages) await send('DELETE', `/api/message/${id}`);
  found = await find();
}

for (const [kind, records] of Object.entries(found)) {
  console.log(`${kind}: ${records.length}`);
  for (const record of records) console.log(`  ${JSON.stringify(record)}`);
}
await api.dispose();
process.exitCode = Object.values(found).flat().length === 0 ? 0 : 1;
