'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

const initialState = {
  isDarkMode: false,
  toggle: () => {
    return;
  },
  enableDarkMode: (_: boolean) => {
    return;
  },
  disableDarkMode: (_: boolean) => {
    return;
  },
};

const ThemeContext = createContext(initialState);

/**
 * Read localStorage synchronously during useState initialization.
 * This avoids calling setState inside useEffect (react-hooks/set-state-in-effect).
 */
function getInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem('darkMode');
  if (stored !== null) {
    return JSON.parse(stored);
  }
  return true; // Default to dark mode
}

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Lazy initializer reads localStorage on first render — no useEffect needed
  const [isDarkMode, setIsDarkMode] = useState<boolean>(getInitialDarkMode);

  const toggle = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const enableDarkMode = useCallback(() => {
    setIsDarkMode(true);
  }, []);

  const disableDarkMode = useCallback(() => {
    setIsDarkMode(false);
  }, []);

  // Sync to localStorage and DOM class — only side effects, no setState
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [isDarkMode]);

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        toggle,
        enableDarkMode,
        disableDarkMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
