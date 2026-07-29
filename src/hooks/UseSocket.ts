import { useEffect, useState } from 'react';
import { getSocket, type AppSocket } from '@/socket/manager';
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket';

/**
 * Returns the singleton socket and a reactive connection status. Useful for
 * showing a "reconnectingâ€¦" indicator in the UI.
 */
export function useSocketConnection(): { socket: AppSocket; connected: boolean } {
  const [connected, setConnected] = useState(false);
  const socket = getSocket();

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    setConnected(socket.connected);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [socket]);

  return { socket, connected };
}

/**
 * Subscribe to a server-emitted socket event for the lifetime of the component.
 * Automatically cleans up the listener on unmount.
 */
export function useSocketEvent<E extends keyof ServerToClientEvents>(
  event: E,
  handler: ServerToClientEvents[E],
): void {
  const socket = getSocket();
  // Cast through a loosely-typed surface; the handler signature is already
  // constrained by the generic `E` at the call site.
  const loose = socket as unknown as {
    on: (e: string, h: (...args: unknown[]) => void) => void;
    off: (e: string, h: (...args: unknown[]) => void) => void;
  };
  useEffect(() => {
    const fn = handler as (...args: unknown[]) => void;
    loose.on(event as string, fn);
    return () => loose.off(event as string, fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, socket]);
}

/** Typed emitter for client â†’ server events. */
export function emitSocket<K extends keyof ClientToServerEvents>(
  event: K,
  ...args: Parameters<ClientToServerEvents[K]>
): void {
  getSocket().emit(event, ...args);
}
