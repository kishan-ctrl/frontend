import { useEffect, useRef } from 'react';
import { getSocket }          from '../services/socketClient';

export const useSocket = (eventMap = {}) => {
  const socket   = getSocket();
  const mapRef   = useRef(eventMap);
  mapRef.current = eventMap;

  useEffect(() => {
    if (!socket) return;
    const entries = Object.entries(mapRef.current);
    entries.forEach(([event, handler]) => socket.on(event, handler));
    return () => {
      entries.forEach(([event, handler]) => socket.off(event, handler));
    };
  }, [socket]);

  return socket;
};