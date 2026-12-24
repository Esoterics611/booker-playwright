import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '../config/env';
import { AuthApi } from './AuthApi';
import { bodyOf, type RequestOptions, type Requester } from './result';

/**
 * A request context that stays logged in as admin.
 *
 * The site ends every session about every 10 minutes, also in the middle of a run. It answers 403 without
 * doing anything, so logging in again and repeating the request is safe. Without this, cleanup would fail
 * too and leave our data on the shared site.
 */
export class AdminSession implements Requester {
  constructor(private readonly request: APIRequestContext) {}

  async fetch(path: string, options?: RequestOptions): Promise<APIResponse> {
    const response = await this.request.fetch(path, options);
    if (response.status() !== 403) return response;

    bodyOf(await new AuthApi(this.request).login({ username: env.adminUsername, password: env.adminPassword }));
    return this.request.fetch(path, options);
  }

  /** Logs in again if the site has ended the session. */
  async renew(): Promise<void> {
    // Any call that needs a login would do, but not every endpoint answers 403: /api/report answers 500.
    await this.fetch('/api/booking', { params: { roomid: 0 } });
  }
}
