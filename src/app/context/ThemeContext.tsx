import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface Theme {
  bg: string;
  card: string;
  profileCard: string;
  text: string;
  muted: string;
  border: string;
  shadow: (color?: string) => string;
  accent: string;
  isDark: boolean;
}

const light: Theme = {
  bg: '#F9F8F3',
  card: '#FFFFFF',
  profileCard: '#13101C',
  text: '#13101C',
  muted: '#55525D',
  border: '#13101C',
  shadow: (color = '#13101C') => `4px 4px 0 ${color}`,
  accent: '#C62828',
  isDark: false,
};

const dark: Theme = {
  bg: '#13101C',
  card: '#1d1929',
  profileCard: '#241f35',
  text: '#F9F8F3',
  muted: 'rgba(249,248,243,0.72)',
  border: 'rgba(249,248,243,0.22)',
  shadow: (color = '#070510') => `4px 4px 0 ${color}`,
  accent: '#ff8585',
  isDark: true,
};

interface Ctx {
  theme: Theme;
  toggle: () => void;
}

const ThemeCtx = createContext<Ctx>({ theme: light, toggle: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('pkd-theme');
      if (saved) return saved === 'dark';
    } catch { /* Storage may be unavailable in embeds. */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const theme = isDark ? dark : light;
  useEffect(() => {
    try { localStorage.setItem('pkd-theme', isDark ? 'dark' : 'light'); } catch { /* Session only */ }
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [isDark]);
  return (
    <ThemeCtx.Provider value={{ theme, toggle: () => setIsDark(d => !d) }}>
      {children}
    </ThemeCtx.Provider>
  );
}

export const useTheme = () => useContext(ThemeCtx);
