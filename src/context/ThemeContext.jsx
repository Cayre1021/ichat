import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => localStorage.getItem('ichat_theme') || 'light-classic');

  const setTheme = useCallback((id) => {
    setThemeState(id);
    localStorage.setItem('ichat_theme', id);
  }, []);

  const applyTheme = useCallback((themeId) => {
    import('../themes').then(mod => {
      const t = mod.themes.find(t => t.id === themeId);
      if (t) {
        document.documentElement.setAttribute('data-theme', themeId);
        const root = document.documentElement;
        Object.entries(t.colors).forEach(([key, val]) => {
          const cssVar = '--' + key.replace(/([A-Z])/g, '-$1').toLowerCase();
          root.style.setProperty(cssVar, val);
        });
      }
    });
  }, []);

  useEffect(() => { applyTheme(theme); }, [theme, applyTheme]);

  // Initial load
  useEffect(() => {
    const saved = localStorage.getItem('ichat_theme') || 'light-classic';
    applyTheme(saved);
  }, [applyTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
