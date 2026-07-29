import { useThemeStore, resolveTheme, type Theme } from '@/store/theme.store';

export function useTheme() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const cycleTheme = useThemeStore((s) => s.cycleTheme);
  return {
    theme,
    resolvedTheme: resolveTheme(theme),
    setTheme: (t: Theme) => setTheme(t),
    cycleTheme,
    toggleTheme: cycleTheme,
  };
}
