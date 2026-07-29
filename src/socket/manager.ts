import { io, type Socket } from 'socket.io-client';
import { env } from '../config/env';
import { getAccessToken } from '../lib/auth-token';
import type { ClientToServerEvents, ServerToClientEvents } from '../types/socket';

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppSocket | null = null;

/** Lazily create the singleton socket. auth.token is populated from memory. */
export function getSocket(): AppSocket {
  if (socket) return socket;
  socket = io(env.socketUrl, {
    autoConnect: false,
    transports: ['websocket'],
    auth: { token: getAccessToken() ?? '' },
  });
  return socket;
}

export function connectSocket(): void {
  const s = getSocket();
  if (!s.connected) {
    s.auth = { token: getAccessToken() ?? '' };
    s.connect();
  }
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}

/** Refresh the auth token on the live socket after an access-token refresh. */
export function updateSocketToken(): void {
  if (socket) {
    socket.auth = { token: getAccessToken() ?? '' };
    // If already connected, force a re-auth by reconnecting.
    if (socket.connected) {
      socket.disconnect().connect();
    }
  }
}
