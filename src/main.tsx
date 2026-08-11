import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { useAuthStore } from './store/authStore';
import { initTheme } from './store/themeStore';

// Apply theme before React renders anything extra
initTheme();

function Root() {
  useEffect(() => {
    useAuthStore.getState().init();
  }, []);
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
