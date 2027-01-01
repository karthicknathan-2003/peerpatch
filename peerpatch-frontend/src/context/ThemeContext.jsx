import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'peerpatch-theme';
const ThemeContext = createContext(null);

/**
 * Provides application-wide light/dark theme state and persistence.
 * Syncs the 'dark' class on 'document.documentElement' so Tailwind 'dark:' variants
 * and shadcn CSS variables update together.
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Apply the active theme class to <html> and persist the user's choice.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Hook to access the current theme ('light' | 'dark') and 'toggleTheme'.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);