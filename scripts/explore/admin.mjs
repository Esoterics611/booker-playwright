// Checks details of the admin pages: a crowded calendar day and unread messages.
// Evidence for docs/APP_NOTES.md, items 16 and 17.
// Run: node --env-file=.env.example scripts/explore/admin.mjs
import { chromium } from '@playwright/test';
import { BASE_URL, call, openSession, show, stamp } from './session.mjs';

const { api, createRoom, createBooking, cleanUp } = await openSession();
const browser = await chromium.launch();

try {
  const admin = await browser.newContext({ baseURL: BASE_URL, storageState: await api.storageState() });

  console.log('\n16. Seven bookings on the same days');
  const nextMonth = new Date();
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1, 12);
  const month = nextMonth.toISOString().slice(0, 7);
  await Promise.all(
    [...'abcdefg'].map(async (suffix) => {
      const { room } = await createRoom(suffix);
      await createBooking(room.roomid, `${month}-12`, `${month}-14`);
    }),
  );
  for (const height of [720, 3000]) {
    const report = await admin.newPage();
    await report.setViewportSize({ width: 1280, height });
    await report.goto('/admin/report');
    await report.getByRole('button', { name: 'Next' }).click();
    const entries = report.getByText(stamp);
    await entries.first().waitFor();
    const more = await report.getByRole('button', { name: /more/ }).allInnerTexts();
    console.log(`  window ${height} high: ${await entries.count()} entries, links: ${more.join(', ') || 'none'}`);
  }

  console.log('\n17. How the inbox shows an unread message');
  const subject = `Subject ${stamp}`;
  show('POST /api/message', await call(api, 'POST', '/api/message', {
    name: `Guest ${stamp}`,
    email: `${stamp}@example.com`,
    phone: '01234567890',
    subject,
    description: 'A message that is long enough.',
  }));
  const inbox = await admin.newPage();
  await inbox.goto('/admin/message');
  const row = inbox.getByText(subject);
  const weight = () => row.evaluate((element) => getComputedStyle(element).fontWeight);
  await row.waitFor();
  console.log(`  font weight before opening: ${await weight()}`);
  await row.click();
  await inbox.getByRole('button', { name: 'Close' }).click();
  console.log(`  font weight after closing: ${await weight()}`);
  await inbox.reload();
  await row.waitFor();
  console.log(`  font weight after a reload: ${await weight()}`);
} finally {
  await browser.close();
  await cleanUp();
}
