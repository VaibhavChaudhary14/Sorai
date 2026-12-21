import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const THEMES = [
  { id: 'cream',    name: 'Cream Paper',   mode: 'Light', bg: '#FAF3E3', card: '#FFFDF7', dot: '#EE6553', dot2: '#FCD353', dot3: '#5CE1B8' },
  { id: 'matcha',   name: 'Matcha Sketch', mode: 'Light', bg: '#F1F7EE', card: '#FCFDF9', dot: '#7ED957', dot2: '#FF9E7D', dot3: '#FFE46B' },
  { id: 'lavender', name: 'Lavender Zine', mode: 'Light', bg: '#F5F0FF', card: '#FFFFFF', dot: '#A78BFA', dot2: '#FF7EB6', dot3: '#FDE047' },
  { id: 'midnight', name: 'Midnight Ink',  mode: 'Dark',  bg: '#111118', card: '#1D1D29', dot: '#FF6B5B', dot2: '#FFD84D', dot3: '#5CE1B8' },
  { id: 'arcade',   name: 'Neon Arcade',   mode: 'Dark',  bg: '#0B101B', card: '#151D2E', dot: '#4FFFB0', dot2: '#5CE1E6', dot3: '#FFE652' },
  { id: 'espresso', name: 'Cozy Espresso', mode: 'Dark',  bg: '#191311', card: '#261D19', dot: '#F27A54', dot2: '#F7C948', dot3: '#82C99A' },
];

const ThemeContext = createContext(null);

export function applyThemeToDom(themeId) {
  document.documentElement.setAttribute('data-theme', themeId || 'cream');
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => document.documentElement.getAttribute('data-theme') || 'cream');

  const applyTheme = useCallback((themeId) => {
    const next = themeId || 'cream';
    setThemeState(next);
    applyThemeToDom(next);
  }, []);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  const value = useMemo(
    () => ({ theme, setTheme: applyTheme, applyTheme, themes: THEMES }),
    [theme, applyTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
