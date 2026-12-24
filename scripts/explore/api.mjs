// Checks how the live REST API behaves. Evidence for docs/APP_NOTES.md, by item number.
// Run: node --env-file=.env.example scripts/explore/api.mjs
import { request } from '@playwright/test';
import { ADMIN_USERNAME, BASE_URL, call, openSession, show, stamp } from './session.mjs';

const { api, login, createRoom, createBooking, ourMessages, cleanUp } = await openSession();

try {
  console.log(`Run ${stamp}`);

  console.log('\n1. Login');
  show('valid login', login);
  console.log(`  set-cookie: ${login.headers['set-cookie']?.replace(/token=[^;]+/, 'token=...') ?? '(none)'}`);
  const guest = await request.newContext({ baseURL: BASE_URL });
  show('wrong password', await call(guest, 'POST', '/api/auth/login', { username: ADMIN_USERNAME, password: 'wrong' }));
  show('create room without login', await call(guest, 'POST', '/api/room', {}));

  console.log('\n2. Create room');
  const { response: roomResponse, room } = await createRoom('a');
  show('create', roomResponse);
  show('read back', await call(api, 'GET', `/api/room/${room.roomid}`));
  show('invalid room', await call(api, 'POST', '/api/room', { roomName: '', type: 'Single', roomPrice: '0' }));

  console.log('\n3. Create booking');
  const first = await createBooking(room.roomid, '2028-03-06', '2028-03-08');
  show('create', first.response);
  show('read back', await call(api, 'GET', `/api/booking/${first.id}`));
  show('read back without login', await call(guest, 'GET', `/api/booking/${first.id}`));

  console.log('\n4. Overlapping booking (existing stay: 6 to 8 March)');
  show('starts during the stay', (await createBooking(room.roomid, '2028-03-07', '2028-03-09')).response);
  show('ends during the stay', (await createBooking(room.roomid, '2028-03-05', '2028-03-07')).response);
  show('same dates', (await createBooking(room.roomid, '2028-03-06', '2028-03-08')).response);
  show('surrounds the stay', (await createBooking(room.roomid, '2028-03-05', '2028-03-09')).response);

  console.log('\n5. Checkout before checkin');
  show('checkout before checkin', (await createBooking(room.roomid, '2028-04-10', '2028-04-08')).response);
  show('checkout on checkin day', (await createBooking(room.roomid, '2028-04-10', '2028-04-10')).response);

  console.log('\n6. Missing and invalid fields');
  const invalid = {
    'no firstname': { firstname: undefined },
    'no lastname': { lastname: undefined },
    'firstname too short': { firstname: 'Al' },
    'invalid email': { email: 'not-an-email' },
    'phone too short': { phone: '123' },
  };
  for (const [label, overrides] of Object.entries(invalid)) {
    show(label, (await createBooking(room.roomid, '2028-05-01', '2028-05-03', overrides)).response);
  }

  console.log('\n7. Back-to-back bookings (one stay per room: 6 to 8 March)');
  const { room: after } = await createRoom('c');
  await createBooking(after.roomid, '2028-03-06', '2028-03-08');
  show('checks in on the checkout day', (await createBooking(after.roomid, '2028-03-08', '2028-03-10')).response);
  const { room: before } = await createRoom('d');
  await createBooking(before.roomid, '2028-03-06', '2028-03-08');
  show('checks out on the checkin day', (await createBooking(before.roomid, '2028-03-04', '2028-03-06')).response);

  console.log('\n10. Does a booking create an inbox message?');
  const { body: bookings } = await call(api, 'GET', `/api/booking?roomid=${room.roomid}`);
  const messages = await ourMessages();
  console.log(`  bookings in our room: ${bookings.bookings.length}, messages with our name: ${messages.length}`);
  if (messages.length) show('example', await call(api, 'GET', `/api/message/${messages[0].id}`));

  console.log('\n11. Does deleting a room delete its bookings?');
  const { room: second } = await createRoom('b');
  const orphan = await createBooking(second.roomid, '2028-06-05', '2028-06-07');
  show('delete room', await call(api, 'DELETE', `/api/room/${second.roomid}`));
  show('room afterwards', await call(api, 'GET', `/api/room/${second.roomid}`));
  show('its booking afterwards', await call(api, 'GET', `/api/booking/${orphan.id}`));

  console.log('\n18. What can be read without logging in? (statuses only, the data belongs to other people)');
  const ourMessage = (await ourMessages())[0];
  for (const path of ['/api/booking?roomid=1', '/api/report', '/api/message', `/api/message/${ourMessage.id}`]) {
    const { status, body } = await call(guest, 'GET', path);
    console.log(`  GET ${path.replace(/message\/\d+/, 'message/{id}')}: ${status}, keys: ${Object.keys(body)}`);
  }

  await guest.dispose();
} finally {
  await cleanUp();
}
