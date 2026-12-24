// Checks how the live pages behave. Evidence for docs/APP_NOTES.md, by item number.
// Run: node --env-file=.env.example scripts/explore/pages.mjs
import { chromium } from '@playwright/test';
import { BASE_URL, call, openSession, show, stamp } from './session.mjs';

const { api, createRoom, createBooking, ourMessages, cleanUp } = await openSession();
const browser = await chromium.launch();
const guest = await browser.newContext({ baseURL: BASE_URL });
const admin = await browser.newContext({ baseURL: BASE_URL, storageState: await api.storageState() });

// Item 8: every API call the pages make, with ids replaced so that repeats collapse.
const calls = new Set();
for (const context of [guest, admin]) {
  context.on('request', (sent) => {
    const { origin, pathname } = new URL(sent.url());
    if (origin === BASE_URL && /^\/(ui-)?api\//.test(pathname)) {
      calls.add(`${sent.method()} ${pathname.replace(/\/\d+/g, '/{id}')}`);
    }
  });
}

const validMessage = {
  Name: `Guest ${stamp}`,
  Email: `${stamp}@example.com`,
  Phone: '01234567890',
  Subject: `Subject ${stamp}`,
  Description: `A message that is long enough, sent by ${stamp}.`,
};

// Fills in the contact form on a new page and submits it.
async function sendMessage(changes = {}) {
  const page = await guest.newPage();
  await page.goto('/');
  for (const [field, value] of Object.entries({ ...validMessage, ...changes })) {
    await page.getByTestId(`Contact${field}`).fill(value);
  }
  const submit = async () => {
    const answered = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/message'));
    await page.getByRole('button', { name: 'Submit' }).click();
    const response = await answered;
    return { status: response.status(), body: await response.json().catch(() => '') };
  };
  return { page, submit, result: await submit() };
}

try {
  console.log(`Run ${stamp}`);

  console.log('\n9. Rooms on the home page');
  const { room } = await createRoom('a');
  const { body: list } = await call(api, 'GET', '/api/room');
  const home = await guest.newPage();
  await home.goto('/');
  const cards = home.getByRole('link', { name: 'Book now', exact: true });
  await cards.first().waitFor();
  const links = await cards.evaluateAll((all) => all.map((link) => link.getAttribute('href').split('?')[0]));
  console.log(`  API: ${list.rooms.length} rooms, ours is number ${list.rooms.findIndex((r) => r.roomid === room.roomid) + 1}`);
  console.log(`  API order: ${list.rooms.map((r) => r.roomid)}`);
  console.log(`  page: ${links.length} cards: ${links}`);
  console.log(`  our description on the page: ${await home.getByText(room.description).count()} times`);

  console.log('\n12. Contact form labels');
  for (const label of ['Name', 'Email', 'Phone', 'Subject', 'Message']) {
    console.log(`  fields labelled "${label}": ${await home.getByLabel(label, { exact: true }).count()}`);
  }

  console.log('\n13. Empty contact form, submitted 10 times');
  const empty = await sendMessage(Object.fromEntries(Object.keys(validMessage).map((field) => [field, ''])));
  const answers = [empty.result];
  while (answers.length < 10) answers.push(await empty.submit());
  const orders = new Set(answers.map(({ body }) => JSON.stringify(body)));
  console.log(`  statuses: ${[...new Set(answers.map(({ status }) => status))]}, different orders: ${orders.size}`);
  console.log(`  first answer: ${[...orders][0]}`);
  console.log(`  on the page: ${JSON.stringify(await empty.page.locator('.alert-danger').allInnerTexts())}`);

  console.log('\n15. Contact form, one invalid field at a time');
  const invalid = [
    ['Name', ''],
    ['Email', ''],
    ['Email', 'not-an-email'],
    ['Phone', ''],
    ['Phone', '123'],
    ['Subject', ''],
    ['Subject', 'Hey'],
    ['Description', ''],
    ['Description', 'Too short'],
  ];
  const outcomes = await Promise.all(invalid.map(([field, value]) => sendMessage({ [field]: value })));
  for (const [index, { page, result }] of outcomes.entries()) {
    const [field, value] = invalid[index];
    const errors = await page.locator('.alert-danger').innerText();
    console.log(`  ${field} "${value}": ${result.status} ${JSON.stringify(errors.split('\n').filter(Boolean))}`);
  }
  const valid = await sendMessage();
  await valid.page.getByText('Thanks for getting in touch').waitFor();
  show('valid message', valid.result);
  console.log(`  on the page: ${JSON.stringify(await valid.page.locator('#contact').innerText())}`);

  console.log('\n14. Guest booking');
  const booking = await guest.newPage();
  await booking.goto(`/reservation/${room.roomid}?checkin=2028-07-03&checkout=2028-07-05`);
  await booking.getByRole('button', { name: 'Reserve Now' }).click();
  await booking.getByLabel('Firstname').fill('Explore');
  await booking.getByLabel('Lastname').fill(stamp);
  await booking.getByLabel('Email').fill(`${stamp}@example.com`);
  await booking.getByLabel('Phone').fill('01234567890');
  const sent = booking.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/booking'));
  await booking.getByRole('button', { name: 'Reserve Now' }).click();
  const answer = await sent;
  console.log(`  ${answer.url().replace(BASE_URL, '')} sent: ${answer.request().postData()}`);
  show('answer', { status: answer.status(), body: await answer.json() });
  const confirmed = booking.getByRole('heading', { name: /confirmed/i });
  await confirmed.waitFor();
  console.log(`  on the page: ${JSON.stringify(await confirmed.locator('..').innerText())}`);

  console.log('\n16. Admin report');
  // Tuesday to Thursday in the second full week of next month.
  const start = new Date();
  start.setUTCMonth(start.getUTCMonth() + 1, 8);
  start.setUTCDate(start.getUTCDate() + ((9 - start.getUTCDay()) % 7));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 2);
  const [checkin, checkout] = [start, end].map((date) => date.toISOString().slice(0, 10));
  await createBooking(room.roomid, checkin, checkout);
  const report = await admin.newPage();
  await report.goto('/admin/report');
  await report.getByRole('button', { name: 'Next' }).click();
  const entry = report.getByText(stamp);
  await entry.first().waitFor();
  console.log(`  stay ${checkin} to ${checkout} shows as: ${JSON.stringify(await entry.allInnerTexts())}`);

  console.log('\n17. Marking a message as read');
  const readState = async () => (await ourMessages()).find(({ subject }) => subject === validMessage.Subject);
  console.log(`  before: ${JSON.stringify(await readState())}`);
  const inbox = await admin.newPage();
  await inbox.goto('/admin/message');
  await inbox.getByText(validMessage.Subject).click();
  await inbox.getByRole('dialog').or(inbox.getByTestId('message')).first().waitFor();
  console.log(`  opened: ${JSON.stringify(await inbox.getByTestId('message').innerText())}`);
  console.log(`  buttons: ${await inbox.getByRole('button').allInnerTexts()}`);
  console.log(`  after opening: ${JSON.stringify(await readState())}`);

  console.log('\n8. API calls made by the pages');
  console.log([...calls].sort().map((line) => `  ${line}`).join('\n'));
} finally {
  await browser.close();
  await cleanUp();
}
