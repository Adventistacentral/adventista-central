import React from 'react';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, TOP } from './theme';

// Botón flotante luna/sol (arriba a la derecha).
export default function ThemeToggle({ accent }) {
  const { dark, toggle, t } = useTheme();
  return (
    <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} hitSlop={8}
      style={{ position: 'absolute', top: TOP - 4, right: 20, zIndex: 50, width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: accent + '66', backgroundColor: dark ? '#000' : '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: accent, shadowOpacity: dark ? 0.55 : 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 0 }, elevation: 6 }}>
      <Ionicons name={dark ? 'moon' : 'sunny'} size={22} color={dark ? '#fff' : accent} />
    </Pressable>
  );
}
