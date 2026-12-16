import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000';

class SocketClient {
  private static instance: Socket | null = null;

  static getInstance(): Socket {
    if (!SocketClient.instance) {
      SocketClient.instance = io(SOCKET_URL, {
        autoConnect: false,
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      // Add debug logs in development
      if (process.env.NODE_ENV === 'development') {
        SocketClient.instance.on('connect', () => {
          console.log('[Socket] Connected ✅');
        });

        SocketClient.instance.on('connect_error', (err) => {
          console.error('[Socket] Connection Error ❌:', err);
        });

        SocketClient.instance.on('disconnect', (reason) => {
          console.log('[Socket] Disconnected ⚠️:', reason);
        });
      }
    }
    return SocketClient.instance;
  }
}

export const socket = SocketClient.getInstance();
export default socket;
