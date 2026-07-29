import { useEffect, type ReactNode } from 'react';
import { applyTheme, useThemeStore } from '@/store/theme.store';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useThemeStore((s) => s.theme);

  // Apply on mount and whenever the theme changes.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // React to OS preference changes while in "system" mode.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (useThemeStore.getState().theme === 'system') applyTheme('system');
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return <>{children}</>;
}
