import { useEffect, useCallback } from 'react';
import { socket } from '../lib/socket';
import { SocketEvents } from '../lib/socket/events';

/**
 * Custom hook to interact with Socket.io client.
 * Provides methods for joining/leaving rooms and listening to events.
 */
export const useSocket = () => {
  const joinRoom = useCallback((room: string) => {
    socket.emit(SocketEvents.JOIN_ROOM, room);
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Socket] Joined room: ${room}`);
    }
  }, []);

  const leaveRoom = useCallback((room: string) => {
    socket.emit(SocketEvents.LEAVE_ROOM, room);
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Socket] Left room: ${room}`);
    }
  }, []);

  const emitEvent = useCallback((event: string, data?: any) => {
    socket.emit(event, data);
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Socket] Emitted event: ${event}`, data);
    }
  }, []);

  const onEvent = useCallback((event: string, callback: (data: any) => void) => {
    socket.on(event, callback);
    return () => {
      socket.off(event, callback);
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Socket] Removed listener for: ${event}`);
      }
    };
  }, []);

  return {
    socket,
    isConnected: socket.connected,
    joinRoom,
    leaveRoom,
    emitEvent,
    onEvent,
  };
};

/**
 * Hook to listen for a specific socket event.
 * Automatically handles cleanup on unmount.
 */
export const useSocketListener = (event: string, callback: (data: any) => void) => {
  useEffect(() => {
    socket.on(event, callback);
    return () => {
      socket.off(event, callback);
    };
  }, [event, callback]);
};

export default useSocket;
