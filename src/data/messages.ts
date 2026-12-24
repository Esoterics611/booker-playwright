import type { NewMessage } from '../api/types';
import { unique } from './unique';

export function newMessage(): NewMessage {
  const id = unique();
  return {
    name: `Guest ${id}`,
    email: `${id}@example.com`,
    phone: '01234567890',
    subject: `Question ${id}`,
    description: 'Is breakfast included in the price of the room?',
  };
}
