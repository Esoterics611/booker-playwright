// Checks what the pages show when the server fails. Evidence for docs/APP_NOTES.md, items 20 and 21.
// The failures are faked inside the browser, so nothing is saved on the site.
// Run: node --env-file=.env.example scripts/explore/failures.mjs
import { Buffer } from 'node:buffer';
import { chromium, request } from '@playwright/test';
import { BASE_URL, call, show } from './session.mjs';

const api = await request.newContext({ baseURL: BASE_URL });
const browser = await chromium.launch();
const guest = await browser.newContext({ baseURL: BASE_URL });

console.log('\n20. Real error answers of POST /ui-api/booking');
show('empty booking', await call(api, 'POST', '/ui-api/booking', {}));
const broken = await api.post('/ui-api/booking', {
  headers: { 'content-type': 'application/json' },
  data: Buffer.from('{ not json'),
});
console.log(`  broken JSON: ${broken.status()} ${await broken.text()}`);

console.log('\n20. What the guest sees when the booking fails with a 500');
const bodies = {
  "the page's own server, []": '[]',
  'a list of errors': '["Something went wrong"]',
  'an object with fieldErrors': '{"fieldErrors":["Something went wrong"]}',
  'an object with errors': '{"errors":["Something went wrong"]}',
  'an object with one error': '{"error":"Something went wrong"}',
  "the REST API's own 500": '{"timestamp":"2026-12-24T18:05:58.310Z","status":500,"error":"Internal Server Error","path":"/booking"}',
  'an empty body': '',
};
await Promise.all(
  Object.entries(bodies).map(async ([label, body]) => {
    const page = await guest.newPage();
    const crashes = [];
    page.on('pageerror', ({ message }) => crashes.push(message.split('\n')[0]));
    await page.route('**/ui-api/booking', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body }),
    );
    await page.goto('/reservation/1?checkin=2028-07-03&checkout=2028-07-05');
    await page.getByRole('button', { name: 'Reserve Now' }).click();
    const answered = page.waitForResponse('**/ui-api/booking');
    await page.getByRole('button', { name: 'Reserve Now' }).click();
    await answered;
    // Whatever happens is over once the page has been idle for a moment.
    await page.waitForTimeout(2000);
    const text = (await page.getByRole('alert').allInnerTexts()).filter(Boolean);
    const heading = await page.getByRole('heading', { level: 1 }).innerText();
    console.log(`  ${label}: heading ${JSON.stringify(heading)}, errors ${JSON.stringify(text)} ${crashes}`);
  }),
);

console.log('\n21. Home page with an empty room list');
const home = await guest.newPage();
await home.route('**/ui-api/room', (route) => route.fulfill({ json: { rooms: [] } }));
const answered = home.waitForResponse('**/ui-api/room');
await home.goto('/');
await answered;
await home.getByRole('heading', { name: 'Our Rooms' }).waitFor();
console.log(`  cards: ${await home.getByRole('link', { name: 'Book now', exact: true }).count()}`);
console.log(`  text in the section: ${JSON.stringify(await home.locator('#rooms').innerText())}`);

await browser.close();
await api.dispose();
