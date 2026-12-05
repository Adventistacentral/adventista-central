import React, { createContext, useContext, useMemo, useState } from 'react';
import { Platform, StatusBar, useColorScheme } from 'react-native';

const KEY = 'ac-theme';
export const TOP = Platform.select({ ios: 56, android: (StatusBar.currentHeight || 24) + 16, default: 28 });

const LIGHT = { bg: '#F4F3F0', card: '#FFFFFF', fg: '#16161A', sub: '#5E5E67', bar: '#FFFFFF', line: '#E3E1DC', field: '#EDECF2', danger: '#B3261E', shadow: 0.1 };
const DARK = { bg: '#050506', card: '#0E0E10', fg: '#F4F4F6', sub: '#A0A0AA', bar: '#0E0E10', line: '#26262B', field: 'rgba(255,255,255,0.08)', danger: '#FF8A80', shadow: 0 };

// Oscurece (pct<0) o aclara (pct>0) un color #RRGGBB.
export const shade = (hex, pct) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct < 0 ? c : 255 - c) * pct)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
};

const read = () => { try { if (Platform.OS === 'web') return window.localStorage.getItem(KEY); } catch {} return null; };
const write = (v) => { try { if (Platform.OS === 'web') window.localStorage.setItem(KEY, v); } catch {} };

const Ctx = createContext(null);
export const useTheme = () => useContext(Ctx);

// Solo dos modos: claro y oscuro. El teléfono decide únicamente el primer arranque.
export function ThemeProvider({ children }) {
  const system = useColorScheme() === 'dark';
  const [dark, setDark] = useState(() => { const s = read(); return s ? s === 'dark' : system; });
  const value = useMemo(() => ({
    dark, t: dark ? DARK : LIGHT,
    toggle: () => { setDark(!dark); write(!dark ? 'dark' : 'light'); },
  }), [dark]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
