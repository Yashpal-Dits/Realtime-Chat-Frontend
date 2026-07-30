import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthTokens } from '../types';
import { api } from '../lib/api';
import { socketManager } from '../lib/socket';
import { MOCK_CURRENT_USER, MOCK_CREDENTIALS } from '../lib/mockData';

// Set to true when no real backend is available
const USE_MOCK = true;
const MOCK_TOKENS: AuthTokens = {
  accessToken: 'mock-access-token-xyz',
  refreshToken: 'mock-refresh-token-xyz',
};

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, displayName: string, password: string) => Promise<void>;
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

        if (USE_MOCK) {
          // Simulate network latency
          await new Promise((r) => setTimeout(r, 600));

          if (
            email === MOCK_CREDENTIALS.email &&
            password === MOCK_CREDENTIALS.password
          ) {
            set({
              user: MOCK_CURRENT_USER,
              tokens: MOCK_TOKENS,
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          }
          set({ isLoading: false });
          throw new Error('Invalid email or password. Use: demo@pulse.chat / password');
        }

        try {
          const { user, tokens } = await api.login({ email, password });
          api.setAccessToken(tokens.accessToken);
          set({ user, tokens, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (email, username, displayName, password) => {
        set({ isLoading: true });

        if (USE_MOCK) {
          await new Promise((r) => setTimeout(r, 600));
          // In mock mode, auto-"verify" and log in
          set({
            user: {
              ...MOCK_CURRENT_USER,
              email,
              username,
              displayName,
            },
            tokens: MOCK_TOKENS,
            isAuthenticated: true,
            isLoading: false,
          });
          return;
        }

        try {
          await api.register({ email, username, displayName, password });
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      verifyEmail: async (email, code) => {
        set({ isLoading: true });

        if (USE_MOCK) {
          await new Promise((r) => setTimeout(r, 400));
          set({ isLoading: false });
          return;
        }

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
        if (!USE_MOCK) {
          try {
            if (tokens?.refreshToken) {
              await api.logout(tokens.refreshToken);
            }
          } catch {
            // swallow
          }
          socketManager.disconnect();
        }
        api.setAccessToken(null);
        set({ user: null, tokens: null, isAuthenticated: false });
      },

      refreshAuth: async () => {
        if (USE_MOCK) return; // tokens never expire in mock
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
