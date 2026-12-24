import { data } from '../../../src/db/client';
import { expect, test } from '../../../src/fixtures/test';

test('a guest sends a message', { tag: ['@ui', '@smoke'] }, async ({ contactForm, messageDetails }) => {
  await contactForm.open();
  await contactForm.send(messageDetails);

  await expect(contactForm.thanksTo(messageDetails.name)).toBeVisible();
  await expect(contactForm.subjectOfThanks(messageDetails.subject)).toBeVisible();
});

for (const [id, row] of Object.entries(data.contactCases)) {
  test(`${row.name} is rejected [${id}]`, { tag: ['@ui', ...row.tags] }, async ({ contactForm, messageDetails }) => {
    await contactForm.open();
    await contactForm.send({ ...messageDetails, [row.field]: row.value });

    // The app returns the errors in a different order each time, so both sides are sorted.
    await expect
      .poll(async () => (await contactForm.errors.allInnerTexts()).sort(), 'exactly these errors')
      .toEqual([...row.errors].sort());
  });
}
