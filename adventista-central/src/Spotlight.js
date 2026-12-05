import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, Easing, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const LINE = 28;

// Barra inferior plana; una línea fina se desliza hasta la pestaña activa.
export default function Spotlight({ items, active, onChange, t }) {
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const first = useRef(true);
  const idx = Math.max(0, items.findIndex((i) => i.key === active));
  useEffect(() => {
    if (!w) return;
    const iw = w / items.length;
    const to = idx * iw + (iw - LINE) / 2;
    if (first.current) { x.setValue(to); first.current = false; }
    else Animated.timing(x, { toValue: to, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [idx, w]);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width - 2)} style={[s.bar, { backgroundColor: t.card, borderColor: t.line }]}>
      {w > 0 && <Animated.View pointerEvents="none" style={[s.line, { backgroundColor: t.accent, transform: [{ translateX: x }] }]} />}
      {items.map((i) => {
        const on = i.key === active;
        return (
          <Pressable key={i.key} style={s.item} onPress={() => onChange(i.key)}
            accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={i.title}>
            <Ionicons name={i.icon} size={22} color={on ? t.accent : t.sub} />
            <Text numberOfLines={1} style={[s.lb, { color: on ? t.fg : t.sub }]}>{i.short || i.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', borderRadius: 20, borderWidth: 1, overflow: 'hidden', height: 68 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 1 },
  line: { position: 'absolute', top: 0, left: 0, width: LINE, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  lb: { fontSize: 10.5, marginTop: 4, fontWeight: '600' },
});
