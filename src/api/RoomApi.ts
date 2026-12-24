import type { APIRequestContext } from '@playwright/test';
import { type ApiResult, toResult } from './result';
import type { NewRoom, Room } from './types';

export class RoomApi {
  constructor(private readonly request: APIRequestContext) {}

  async create(room: NewRoom): Promise<ApiResult<Room>> {
    return toResult(await this.request.post('/api/room', { data: room }));
  }

  async get(roomid: number): Promise<ApiResult<Room>> {
    return toResult(await this.request.get(`/api/room/${roomid}`));
  }

  async list(): Promise<ApiResult<{ rooms: Room[] }>> {
    return toResult(await this.request.get('/api/room'));
  }

  async delete(roomid: number): Promise<ApiResult<null>> {
    return toResult(await this.request.delete(`/api/room/${roomid}`));
  }
}
