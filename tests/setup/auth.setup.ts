import { AuthApi } from '../../src/api/AuthApi';
import { authFile } from '../../src/config/auth';
import { env } from '../../src/config/env';
import { expect, test as setup } from '../../src/fixtures/test';

setup('log in as admin', async ({ request }) => {
  const login = await new AuthApi(request).login({ username: env.adminUsername, password: env.adminPassword });
  expect(login.status, 'admin login').toBe(200);

  await request.storageState({ path: authFile });
});
