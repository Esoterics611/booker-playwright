import { type ApiResult, type Requester, toResult } from './result';
import type { Booking, CreatedBooking, NewBooking } from './types';

export class BookingApi {
  constructor(private readonly request: Requester) {}

  /** Accepts incomplete bookings, so tests can send invalid ones. */
  async create(booking: Partial<NewBooking>): Promise<ApiResult<CreatedBooking>> {
    return toResult(await this.request.fetch('/api/booking', { method: 'POST', data: booking }));
  }

  async get(bookingid: number): Promise<ApiResult<Booking>> {
    return toResult(await this.request.fetch(`/api/booking/${bookingid}`));
  }

  async listForRoom(roomid: number): Promise<ApiResult<{ bookings: Booking[] }>> {
    return toResult(await this.request.fetch('/api/booking', { params: { roomid } }));
  }

  async delete(bookingid: number): Promise<ApiResult<null>> {
    return toResult(await this.request.fetch(`/api/booking/${bookingid}`, { method: 'DELETE' }));
  }
}
