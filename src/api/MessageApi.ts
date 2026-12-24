import { type ApiResult, type Requester, toResult } from './result';
import type { MessageSummary, NewMessage } from './types';

export class MessageApi {
  constructor(private readonly request: Requester) {}

  async create(message: NewMessage): Promise<ApiResult<NewMessage & { messageid: number }>> {
    return toResult(await this.request.fetch('/api/message', { method: 'POST', data: message }));
  }

  async list(): Promise<ApiResult<{ messages: MessageSummary[] }>> {
    return toResult(await this.request.fetch('/api/message'));
  }

  async delete(id: number): Promise<ApiResult<null>> {
    return toResult(await this.request.fetch(`/api/message/${id}`, { method: 'DELETE' }));
  }
}
