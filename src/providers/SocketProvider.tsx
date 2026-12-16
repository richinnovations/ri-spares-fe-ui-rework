'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { socket } from '../lib/socket';
import { SocketEvents } from '../lib/socket/events';
import { useAppDispatch } from '../store/hooks'; // Fixed import

interface SocketContextType {
  isConnected: boolean;
  socket: typeof socket;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const dispatch = useAppDispatch(); // Available if SocketProvider is inside StoreProvider

  useEffect(() => {
    // Manually connect on mount
    socket.connect();

    const onConnect = () => {
      setIsConnected(true);
      // Dispatch Redux action here if needed, e.g., dispatch(setSocketConnected(true));
    };

    const onDisconnect = () => {
      setIsConnected(false);
      // Dispatch Redux action here if needed
    };

    const onConnectError = (err: Error) => {
      console.error('[SocketProvider] Connection error:', err);
    };

    // Listen to connection events
    socket.on(SocketEvents.CONNECT, onConnect);
    socket.on(SocketEvents.DISCONNECT, onDisconnect);
    socket.on(SocketEvents.CONNECT_ERROR, onConnectError);

    return () => {
      // Disconnect on unmount
      socket.off(SocketEvents.CONNECT, onConnect);
      socket.off(SocketEvents.DISCONNECT, onDisconnect);
      socket.off(SocketEvents.CONNECT_ERROR, onConnectError);
      socket.disconnect();
    };
  }, [dispatch]);

  return (
    <SocketContext.Provider value={{ isConnected, socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocketContext must be used within a SocketProvider');
  }
  return context;
};

export default SocketProvider;
