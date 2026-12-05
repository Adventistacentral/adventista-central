import React from 'react';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, TOP } from './theme';

// Botón flotante luna/sol (arriba a la derecha).
export default function ThemeToggle() {
  const { dark, toggle, t } = useTheme();
  return (
    <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} hitSlop={8}
      style={{ position: 'absolute', top: TOP - 4, right: 20, zIndex: 50, width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={dark ? 'moon-outline' : 'sunny-outline'} size={20} color={t.fg} />
    </Pressable>
  );
}
