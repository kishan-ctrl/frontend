import { io }    from 'socket.io-client';
import store      from '../app/store';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const connectSocket = () => {
  const token = store.getState().auth.accessToken;
  
  if (socket?.connected) {
    // If we have a token now but the socket was connected as a guest, reconnect with token
    if (token && !socket.auth?.token) {
      socket.disconnect();
    } else {
      return socket;
    }
  }

  socket = io(SOCKET_URL, {
    auth:              token ? { token } : {},
    transports:        ['websocket'],
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
  });

  socket.on('connect',     () => console.log('Socket connected'));
  socket.on('disconnect',  () => console.log('Socket disconnected'));
  socket.on('connect_error', (err) => console.error('Socket error:', err.message));

  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};

export const getSocket = () => socket;

export const emitEvent = (event, data) => socket?.emit(event, data);