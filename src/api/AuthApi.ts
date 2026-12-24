import { type ApiResult, type Requester, toResult } from './result';
import type { Credentials } from './types';

export class AuthApi {
  constructor(private readonly request: Requester) {}

  /** The body is empty. The token arrives as a cookie, which the request context keeps. */
  async login(credentials: Credentials): Promise<ApiResult<null>> {
    return toResult(await this.request.fetch('/api/auth/login', { method: 'POST', data: credentials }));
  }
}
