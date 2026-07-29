import { useEffect } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AmbientBackground } from '@/components/ambient-background';
import { QueryProvider, SocketProvider, ThemeProvider, ToastProvider } from '@/providers';
import { useAuthStore } from '@/store/auth.store';
import { AppRoutes } from '@/routes';

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);

  // Restore the session from the httpOnly refresh cookie on boot.
  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <QueryProvider>
      <ThemeProvider>
        <TooltipProvider delayDuration={200}>
          <SocketProvider>
            <AmbientBackground />
            <AppRoutes />
            <ToastProvider />
          </SocketProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
