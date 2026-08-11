import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState, useMemo } from 'react';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';

// Landing Page
import LandingPage from './pages/LandingPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Chat Pages
import ChatPage from './pages/chat/ChatPage';


// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, tokens } = useAuthStore();
  if (!isAuthenticated || !tokens) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, tokens } = useAuthStore();
  if (isAuthenticated && tokens) return <Navigate to="/chat" replace />;
  return <>{children}</>;
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-app flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl gradient-funky flex items-center justify-center animate-pulse">
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>
        <p className="text-sm text-muted">Loading Pulse…</p>
      </div>
    </div>
  );
}

export default function App() {
  const [hydrating, setHydrating] = useState(true);
  const { refreshAuth } = useAuthStore();
  const { theme } = useThemeStore();

  // Compute toast style based on current theme
  const toastStyle = useMemo(() => {
    if (theme === 'light') {
      return {
        background: '#ffffff',
        color: '#1a1520',
        border: '1px solid rgba(15,12,25,0.08)',
        borderRadius: '12px',
        boxShadow: '0 10px 30px -10px rgba(15,12,25,0.15)',
      } as React.CSSProperties;
    }
    return {
      background: '#1f1d27',
      color: '#f5f3ef',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '12px',
      boxShadow: '0 10px 30px -10px rgba(0,0,0,0.6)',
    } as React.CSSProperties;
  }, [theme]);

  // Try refreshing tokens on mount if we have persisted state
  useEffect(() => {
    const { tokens } = useAuthStore.getState();
    if (tokens?.refreshToken) {
      refreshAuth().finally(() => setHydrating(false));
    } else {
      setHydrating(false);
    }
  }, []);

  if (hydrating) return <LoadingScreen />;

  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: toastStyle,
          success: {
            iconTheme: theme === 'light'
              ? { primary: '#10b981', secondary: '#fff' }
              : { primary: '#10b981', secondary: '#fff' },
          },
          error: {
            iconTheme: theme === 'light'
              ? { primary: '#ef4444', secondary: '#fff' }
              : { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />

      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/verify-email" element={<PublicRoute><VerifyEmailPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
       
      </Routes>
    </BrowserRouter>
  );
}
