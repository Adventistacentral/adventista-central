import React, { createContext, useContext, useMemo, useState } from 'react';
import { Platform, StatusBar, useColorScheme } from 'react-native';

const KEY = 'ac-theme';
export const TOP = Platform.select({ ios: 56, android: (StatusBar.currentHeight || 24) + 16, default: 28 });

// Carbón y dorado mate: un solo acento para toda la app.
const DARK = { bg: '#111113', card: '#18181B', fg: '#ECECEE', sub: '#9B9BA3', line: '#2A2A2E', field: '#1F1F23', accent: '#C2A25D', onAccent: '#14110A', danger: '#FF8A80' };
const LIGHT = { bg: '#F6F5F1', card: '#FFFFFF', fg: '#18181B', sub: '#62626A', line: '#E4E2DA', field: '#EFEEE9', accent: '#8A6D2F', onAccent: '#FFFFFF', danger: '#B3261E' };

const read = () => { try { if (Platform.OS === 'web') return window.localStorage.getItem(KEY); } catch {} return null; };
const write = (v) => { try { if (Platform.OS === 'web') window.localStorage.setItem(KEY, v); } catch {} };

const Ctx = createContext(null);
export const useTheme = () => useContext(Ctx);

// Solo claro y oscuro. El teléfono decide únicamente el primer arranque.
export function ThemeProvider({ children }) {
  const system = useColorScheme() === 'dark';
  const [dark, setDark] = useState(() => { const s = read(); return s ? s === 'dark' : system; });
  const value = useMemo(() => ({
    dark, t: dark ? DARK : LIGHT,
    toggle: () => { setDark(!dark); write(!dark ? 'dark' : 'light'); },
  }), [dark]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
