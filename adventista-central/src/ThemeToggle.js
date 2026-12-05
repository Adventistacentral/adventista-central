import React from 'react';
import { Dimensions } from 'react-native';
import Spotlight from './Spotlight';
import { useTheme, TOP } from './theme';

const ITEMS = [
  { key: 'light', icon: 'sunny-outline', title: 'Modo claro' },
  { key: 'dark', icon: 'moon-outline', title: 'Modo oscuro' },
];

// Botón claro/oscuro con el mismo haz de luz del menú.
export default function ThemeToggle() {
  const { dark, toggle, t } = useTheme();
  const onChange = (key, e) => {
    if ((key === 'dark') === dark) return;
    const n = e && e.nativeEvent;
    const x = n && n.pageX != null ? n.pageX : Dimensions.get('window').width - 45;
    const y = n && n.pageY != null ? n.pageY : TOP + 20;
    toggle(x, y);
  };
  return <Spotlight items={ITEMS} active={dark ? 'dark' : 'light'} onChange={onChange} t={t} height={50} labels={false} style={{ position: 'absolute', top: TOP - 6, right: 18, width: 108, zIndex: 50 }} />;
}
