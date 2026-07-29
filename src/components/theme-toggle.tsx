import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Monitor, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/UseTheme';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Theme } from '@/store/theme.store';

const ICONS: Record<Theme, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

const LABELS: Record<Theme, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, cycleTheme } = useTheme();
  const Icon = ICONS[theme];
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      className={cn('relative overflow-hidden', className)}
      aria-label={`Theme: ${LABELS[theme]} (click to change)`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 14, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="flex items-center justify-center"
        >
          <Icon className="h-5 w-5" />
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}
