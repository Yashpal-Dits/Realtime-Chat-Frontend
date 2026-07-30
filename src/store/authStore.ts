import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthTokens } from '../types';
import { api } from '../lib/api';
import { socketManager } from '../lib/socket';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  verifyEmail: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { accessToken, refreshToken, user } = await api.login({ email, password });
          const tokens = { accessToken, refreshToken };
          api.setAccessToken(accessToken);
          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (email, username, password) => {
        set({ isLoading: true });
        try {
          await api.register({ email, username, password });
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      verifyEmail: async (email, code) => {
        set({ isLoading: true });
        try {
          await api.verifyEmail({ email, code });
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        const { tokens } = get();
        try {
          if (tokens?.refreshToken) {
            await api.logout(tokens.refreshToken);
          }
        } catch {
          // swallow
        }
        socketManager.disconnect();
        api.setAccessToken(null);
        set({ user: null, tokens: null, isAuthenticated: false });
      },

      refreshAuth: async () => {
        const { tokens } = get();
        if (!tokens?.refreshToken) {
          set({ isAuthenticated: false });
          return;
        }
        try {
          const newTokens = await api.refreshTokens(tokens.refreshToken);
          api.setAccessToken(newTokens.accessToken);
          set({ tokens: newTokens, isAuthenticated: true });
        } catch {
          set({ user: null, tokens: null, isAuthenticated: false });
        }
      },

      updateUser: (data) => {
        const { user } = get();
        if (user) set({ user: { ...user, ...data } });
      },

      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'pulse-auth',
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
