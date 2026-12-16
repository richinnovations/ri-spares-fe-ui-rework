/**
 * Socket.io Event Definitions
 * 
 * Mirror of server events to keep in sync.
 * Use these constants instead of magic strings for event names.
 */

export const SocketEvents = {
  // Connection Events
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',
  
  // Custom Events (Add as needed)
  JOIN_ROOM: 'join_room',
  LEAVE_ROOM: 'leave_room',
  
  // Example feature events
  // SEARCH_UPDATE: 'search_update',
  // NOTIFICATION: 'notification',
} as const;

export const SocketRooms = {
  // Define room names here
  // GLOBAL: 'global',
  // USER: (userId: string) => `user_${userId}`,
} as const;

export type SocketEventName = typeof SocketEvents[keyof typeof SocketEvents];
export type SocketRoomName = typeof SocketRooms[keyof typeof SocketRooms];
