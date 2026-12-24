// Shared by the explore scripts: log in, remember what was created, delete exactly that.
import { mkdirSync, writeFileSync } from 'node:fs';
import { request } from '@playwright/test';

export const { BASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
if (!BASE_URL || !ADMIN_USERNAME || !ADMIN_PASSWORD) {
  throw new Error('Run with: node --env-file=.env.example <script>');
}

// Part of every name we create, so our records can be told apart from other people's.
export const stamp = `x${Date.now().toString(36)}`;

export async function call(api, method, path, data) {
  const response = await api.fetch(path, { method, data });
  const text = await response.text();
  let body = text;
  try {
    body = JSON.parse(text);
  } catch {
    // Not JSON: keep the text, because an empty or HTML body is a finding too.
  }
  return { status: response.status(), body, headers: response.headers() };
}

export function show(label, { status, body }) {
  if (body === '') {
    console.log(`  ${label}: ${status} (empty body)`);
  } else if (body.errorMessage) {
    // The app's validation errors carry a long Java message. The useful part is fieldErrors.
    const keys = Object.keys(body).join(', ');
    console.log(`  ${label}: ${status} keys: ${keys}; fieldErrors: ${JSON.stringify(body.fieldErrors)}`);
  } else {
    console.log(`  ${label}: ${status} ${JSON.stringify(body)}`);
  }
}

export async function openSession() {
  // The context keeps the login cookie and sends it with every later request, like a browser.
  const api = await request.newContext({ baseURL: BASE_URL });
  const login = await call(api, 'POST', '/api/auth/login', {
    username: ADMIN_USERNAME,
    password: ADMIN_PASSWORD,
  });

  const created = { rooms: [], bookings: [] };
  const remember = (kind, id) => {
    created[kind].push(id);
    // A copy on disk, in case the script is killed before it can clean up.
    mkdirSync('test-results', { recursive: true });
    writeFileSync('test-results/explore-created.json', JSON.stringify({ stamp, ...created }));
  };

  async function createRoom(suffix, overrides = {}) {
    const roomName = `${stamp}${suffix}`;
    const response = await call(api, 'POST', '/api/room', {
      roomName,
      type: 'Single',
      accessible: false,
      description: `Temporary room ${roomName}`,
      image: 'https://www.mwtestconsultancy.co.uk/img/room1.jpg',
      roomPrice: '111',
      features: ['WiFi'],
      ...overrides,
    });
    const { body } = await call(api, 'GET', '/api/room');
    const room = body.rooms.find((candidate) => candidate.roomName === roomName);
    if (room) remember('rooms', room.roomid);
    return { response, room };
  }

  async function createBooking(roomid, checkin, checkout, overrides = {}) {
    const response = await call(api, 'POST', '/api/booking', {
      roomid,
      firstname: 'Explore',
      lastname: stamp,
      depositpaid: false,
      email: `${stamp}@example.com`,
      phone: '01234567890',
      bookingdates: { checkin, checkout },
      ...overrides,
    });
    const id = response.body.bookingid ?? response.body.booking?.bookingid;
    if (id) remember('bookings', id);
    return { response, id };
  }

  async function ourMessages() {
    const { body } = await call(api, 'GET', '/api/message');
    return body.messages.filter(({ name, subject }) => `${name} ${subject}`.includes(stamp));
  }

  async function cleanUp() {
    console.log('\nCleanup');
    // A room can hold bookings we got no id for, such as one made through the page.
    for (const roomid of created.rooms) {
      const { body } = await call(api, 'GET', `/api/booking?roomid=${roomid}`);
      for (const { bookingid } of body.bookings ?? []) {
        if (!created.bookings.includes(bookingid)) created.bookings.push(bookingid);
      }
    }
    for (const id of created.bookings) {
      console.log(`  booking ${id}:`, (await call(api, 'DELETE', `/api/booking/${id}`)).status);
    }
    for (const { id } of await ourMessages()) {
      console.log(`  message ${id}:`, (await call(api, 'DELETE', `/api/message/${id}`)).status);
    }
    for (const id of created.rooms) {
      console.log(`  room ${id}:`, (await call(api, 'DELETE', `/api/room/${id}`)).status);
    }
    const { body } = await call(api, 'GET', '/api/room');
    const rooms = body.rooms.filter(({ roomName }) => roomName.includes(stamp)).length;
    console.log(`  left behind: ${rooms} rooms, ${(await ourMessages()).length} messages`);
    await api.dispose();
  }

  return { api, login, createRoom, createBooking, ourMessages, cleanUp };
}
