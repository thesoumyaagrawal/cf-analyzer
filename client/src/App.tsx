import { useEffect } from 'react';

import { Toaster } from './components/ui/toaster';
import { useThemeStore } from './store/themeStore';
import { AppRoutes } from './routes';

export default function App() {
  const { theme } = useThemeStore();

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  return (
    <>
      <AppRoutes />
      <Toaster />
    </>
  );
}
