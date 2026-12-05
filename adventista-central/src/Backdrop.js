import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Fondo de pantalla con resplandor del color del grupo.
export default function Backdrop({ accent, t, dark, children }) {
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <LinearGradient pointerEvents="none" colors={[accent + (dark ? '55' : '33'), accent + '00']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 380 }} />
      {children}
    </View>
  );
}

// Ondas luminosas teñidas con el color del grupo (para tarjetas).
export function Waves({ accent, dark, opacity }) {
  return (
    <Image source={require('../assets/ondas.png')} resizeMode="cover" pointerEvents="none"
      style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', tintColor: accent, opacity: opacity ?? (dark ? 0.85 : 0.5) }]} />
  );
}
