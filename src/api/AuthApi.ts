import type { APIRequestContext } from '@playwright/test';
import { type ApiResult, toResult } from './result';
import type { Credentials } from './types';

export class AuthApi {
  constructor(private readonly request: APIRequestContext) {}

  /** The body is empty. The token arrives as a cookie, which the request context keeps. */
  async login(credentials: Credentials): Promise<ApiResult<null>> {
    return toResult(await this.request.post('/api/auth/login', { data: credentials }));
  }
}
