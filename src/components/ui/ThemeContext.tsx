import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme as rnUseColorScheme } from 'react-native';
import { getThemePreference, setThemePreference } from '../../storage/preferences';

export const lightColors = {
  background: '#f8fafc',
  card: '#ffffff',
  text: '#0f172a',
  textSecondary: '#64748b',
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  border: '#e2e8f0',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  accent: '#8b5cf6',
  surface: '#ffffff',
  shadow: '#000000',
  tipBackground: '#fffbeb',
  tipText: '#78350f',
  inputBackground: '#f1f5f9',
};

export const darkColors = {
  background: '#0f172a',
  card: '#1e293b',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  primary: '#818cf8',
  primaryDark: '#6366f1',
  border: '#334155',
  success: '#34d399',
  warning: '#fbbf24',
  danger: '#f87171',
  accent: '#a78bfa',
  surface: '#1e293b',
  shadow: '#000000',
  tipBackground: '#78350f30',
  tipText: '#fde68a',
  inputBackground: '#334155',
};

export type ThemeColors = typeof lightColors;

interface ThemeContextType {
  colors: ThemeColors;
  isDark: boolean;
  themePreference: 'light' | 'dark' | 'system';
  setTheme: (pref: 'light' | 'dark' | 'system') => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = rnUseColorScheme();
  const [themePreference, setThemePreferenceState] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    const loadTheme = async () => {
      const saved = await getThemePreference();
      setThemePreferenceState(saved);
    };
    loadTheme();
  }, []);

  const setTheme = async (pref: 'light' | 'dark' | 'system') => {
    setThemePreferenceState(pref);
    await setThemePreference(pref);
  };

  const isDark =
    themePreference === 'system'
      ? systemScheme === 'dark'
      : themePreference === 'dark';

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colors, isDark, themePreference, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
