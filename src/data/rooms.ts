import type { NewRoom } from '../api/types';
import { unique } from './unique';

export function newRoom(): NewRoom {
  const roomName = unique();
  return {
    roomName,
    type: 'Double',
    accessible: true,
    // Guests never see the room name, so the description is what identifies the room on the home page.
    description: `Test room ${roomName}`,
    image: '/images/room2.jpg',
    roomPrice: 123,
    features: ['WiFi', 'TV'],
  };
}
