import { AuthApi } from '../../src/api/AuthApi';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures/test';

test('admin login sets a token cookie', { tag: ['@api', '@smoke'] }, async ({ request }) => {
  const login = await new AuthApi(request).login({ username: env.adminUsername, password: env.adminPassword });

  expect(login).toEqual({ ok: true, status: 200, body: null });
  const { cookies } = await request.storageState();
  expect(cookies).toEqual([expect.objectContaining({ name: 'token', value: expect.stringMatching(/\w+/) })]);
});

test('admin login rejects a wrong password', { tag: ['@api', '@regression'] }, async ({ request }) => {
  const login = await new AuthApi(request).login({ username: env.adminUsername, password: 'not-the-password' });

  expect(login).toEqual({ ok: false, status: 403, body: null });
  const { cookies } = await request.storageState();
  expect(cookies, 'no cookie after a failed login').toEqual([]);
});
