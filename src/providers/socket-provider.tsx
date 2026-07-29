import { useEffect, type ReactNode } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { connectSocket, disconnectSocket } from '@/socket/manager';

/**
 * Connects the WebSocket whenever the user is authenticated and tears it down
 * on logout (or when the axios interceptor broadcasts `auth:logout` after a
 * failed refresh).
 */
export function SocketProvider({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    if (status === 'authenticated') {
      connectSocket();
    } else {
      disconnectSocket();
    }

    const onLogout = () => disconnectSocket();
    window.addEventListener('auth:logout', onLogout);
    return () => {
      window.removeEventListener('auth:logout', onLogout);
    };
  }, [status]);

  return <>{children}</>;
}
