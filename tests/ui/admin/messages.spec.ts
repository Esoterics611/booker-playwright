import { bodyOf } from '../../../src/api/result';
import { authFile } from '../../../src/config/auth';
import { expect, test } from '../../../src/fixtures/test';

test.use({ storageState: authFile });

// The inbox shows unread messages in bold.
const unread = '700';
const read = '400';

test('opening a message marks it as read', { tag: ['@ui', '@regression'] }, async ({
  adminApi,
  messageDetails,
  messagesPage,
}) => {
  bodyOf(await adminApi.messages.create(messageDetails));
  await messagesPage.showOnly(messageDetails.subject);
  const row = messagesPage.withSubject(messageDetails.subject);

  await test.step('find the unread message in the inbox', async () => {
    await messagesPage.open();
    await expect(row).toHaveCSS('font-weight', unread);
  });

  await test.step('open it', async () => {
    await row.click();
    await expect(messagesPage.message).toContainText(messageDetails.description);
  });

  await test.step('see it marked as read, in the API and in the inbox', async () => {
    // The page sends the read mark in the background, so the API may need a moment.
    await expect
      .poll(async () => {
        const { messages } = bodyOf(await adminApi.messages.list());
        return messages.find(({ subject }) => subject === messageDetails.subject)?.read;
      }, 'read, according to the API')
      .toBe(true);

    // BUG-09: the inbox shows the change only after it is opened again.
    await messagesPage.open();
    await expect(row).toHaveCSS('font-weight', read);
  });
});
