import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

// Barra píldora con haz de luz cónico que se desliza hasta la opción activa.
// Se usa en el menú inferior y en el botón claro/oscuro.
export default function Spotlight({ items, active, onChange, t, height = 76, labels = true, style }) {
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const first = useRef(true);
  const idx = Math.max(0, items.findIndex((i) => i.key === active));
  const iw = w / items.length;

  useEffect(() => {
    if (!w) return;
    if (first.current) { x.setValue(idx * iw); first.current = false; }
    else Animated.spring(x, { toValue: idx * iw, stiffness: 190, damping: 17, mass: 1, useNativeDriver: true }).start();
  }, [idx, w]);

  // Geometría del haz: ancho de la tapa arriba y ancho completo de la celda abajo.
  const capW = Math.min(44, iw * 0.7) || 30;
  const half = iw / 2;
  const slope = (half - capW / 2) / height;
  const above = capW / 2 / slope;
  const H = above + height;
  const cone = t.accent + (t.bg === '#111113' ? '66' : '55');

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width - 2)} style={[s.bar, { height, borderRadius: height / 2, backgroundColor: t.card, borderColor: t.accent + '55' }, style]}>
      {w > 0 && (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, width: iw, height, overflow: 'hidden', transform: [{ translateX: x }] }}>
          <View style={{ position: 'absolute', top: -above, left: 0, width: 0, height: 0, borderLeftWidth: half, borderRightWidth: half, borderBottomWidth: H, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: cone }} />
          <LinearGradient colors={[t.card + '00', t.card]} style={StyleSheet.absoluteFill} />
          <View style={{ position: 'absolute', top: 0, left: (iw - capW) / 2, width: capW, height: 4, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: t.accent, shadowColor: t.accent, shadowOpacity: 1, shadowRadius: 10, shadowOffset: { width: 0, height: 2 } }} />
        </Animated.View>
      )}
      {items.map((i) => {
        const on = i.key === active;
        return (
          <Pressable key={i.key} style={s.item} onPress={(e) => onChange(i.key, e)}
            accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={i.title}>
            <Ionicons name={i.icon} size={labels ? 23 : 22} color={on ? t.accent : t.sub} />
            {labels && <Text numberOfLines={1} style={[s.lb, { color: on ? t.fg : t.sub }]}>{i.short || i.label}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', borderWidth: 1, overflow: 'hidden' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 1 },
  lb: { fontSize: 11, marginTop: 5, fontWeight: '700' },
});
