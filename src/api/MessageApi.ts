import type { APIRequestContext } from '@playwright/test';
import { type ApiResult, toResult } from './result';
import type { MessageSummary, NewMessage } from './types';

export class MessageApi {
  constructor(private readonly request: APIRequestContext) {}

  async create(message: NewMessage): Promise<ApiResult<NewMessage & { messageid: number }>> {
    return toResult(await this.request.post('/api/message', { data: message }));
  }

  async list(): Promise<ApiResult<{ messages: MessageSummary[] }>> {
    return toResult(await this.request.get('/api/message'));
  }

  async delete(id: number): Promise<ApiResult<null>> {
    return toResult(await this.request.delete(`/api/message/${id}`));
  }
}
