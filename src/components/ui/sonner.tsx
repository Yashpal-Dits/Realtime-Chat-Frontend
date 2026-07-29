import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { useTheme } from '@/hooks/UseTheme';

/** App-wide toast surface, themed to match the current light/dark mode. */
export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme}
      position="top-center"
      toastOptions={{
        classNames: {
          toast:
            'glass-strong text-foreground border border-white/20 shadow-xl',
          description: 'text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground',
        },
      }}
      {...props}
    />
  );
}
