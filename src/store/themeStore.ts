import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'dark' | 'light';

interface ThemeState {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  if (theme === 'light') root.classList.add('light');
  else root.classList.remove('light');
  root.style.colorScheme = theme;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      toggle: () => {
        const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        set({ theme: next });
      },
      setTheme: (t) => {
        applyTheme(t);
        set({ theme: t });
      },
    }),
    {
      name: 'pulse-theme',
      partialize: (s) => ({ theme: s.theme }),
      onRehydrateStorage: () => (state) => {
        // Apply theme immediately when storage is rehydrated (before React paints much)
        if (state?.theme) applyTheme(state.theme);
      },
    },
  ),
);

// Called early from main.tsx to avoid theme flash
export function initTheme() {
  try {
    const stored = localStorage.getItem('pulse-theme');
    const theme: Theme = stored ? (JSON.parse(stored)?.state?.theme ?? 'dark') : 'dark';
    applyTheme(theme);
  } catch {
    applyTheme('dark');
  }
}
