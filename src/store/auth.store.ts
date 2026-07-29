import { create } from 'zustand';
import { authApi } from '../api/auth';
import { clearAccessToken, setAccessToken } from '../lib/auth-token';
import type { LoginPayload, RegisterPayload } from '../types/auth';
import type { User } from '../types/user';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  setUser: (user: User | null) => void;
  setStatus: (status: AuthStatus) => void;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: 'idle',
  error: null,

  setUser: (user) => set({ user }),
  setStatus: (status) => set({ status }),

  login: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      const res = await authApi.login(payload);
      setAccessToken(res.accessToken);
      set({ user: res.user, status: 'authenticated' });
    } catch (err) {
      set({ status: 'unauthenticated', error: (err as Error).message });
      throw err;
    }
  },

  register: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      await authApi.register(payload);
      // Registration succeeds but the user must verify email before logging in.
      set({ status: 'unauthenticated' });
    } catch (err) {
      set({ error: (err as Error).message });
      throw err;
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout; we clear the session regardless.
    } finally {
      clearAccessToken();
      set({ user: null, status: 'unauthenticated' });
    }
  },

  fetchMe: async () => {
    try {
      const user = await authApi.me();
      set({ user, status: 'authenticated' });
    } catch {
      clearAccessToken();
      set({ user: null, status: 'unauthenticated' });
    }
  },

  /**
   * Restore the session on app boot. The in-memory access token is gone after a
   * reload, but the httpOnly refresh cookie persists. `authApi.me` will 401 if
   * needed, and the axios interceptor transparently refreshes the token. If the
   * cookie is also absent, the session is treated as unauthenticated.
   */
  hydrate: async () => {
    if (get().status !== 'idle') return;
    set({ status: 'loading' });
    try {
      const user = await authApi.me();
      set({ user, status: 'authenticated' });
    } catch {
      clearAccessToken();
      set({ user: null, status: 'unauthenticated' });
    }
  },
}));
