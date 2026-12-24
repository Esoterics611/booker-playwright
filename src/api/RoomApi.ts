import { type ApiResult, type Requester, toResult } from './result';
import type { NewRoom, Room } from './types';

export class RoomApi {
  constructor(private readonly request: Requester) {}

  async create(room: NewRoom): Promise<ApiResult<Room>> {
    return toResult(await this.request.fetch('/api/room', { method: 'POST', data: room }));
  }

  async get(roomid: number): Promise<ApiResult<Room>> {
    return toResult(await this.request.fetch(`/api/room/${roomid}`));
  }

  async list(): Promise<ApiResult<{ rooms: Room[] }>> {
    return toResult(await this.request.fetch('/api/room'));
  }

  async delete(roomid: number): Promise<ApiResult<null>> {
    return toResult(await this.request.fetch(`/api/room/${roomid}`, { method: 'DELETE' }));
  }
}
