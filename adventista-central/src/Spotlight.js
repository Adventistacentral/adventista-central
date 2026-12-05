import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Barra flotante con haz de luz cónico sobre la pestaña activa.
export default function Spotlight({ items, active, onChange, accent, t }) {
  return (
    <View style={[s.bar, { backgroundColor: t.bar, borderColor: accent + '44', shadowColor: accent, shadowOpacity: t.shadow ? 0.25 : 0.4 }]}>
      {items.map((i) => {
        const on = i.key === active;
        return (
          <Pressable key={i.key} style={s.item} onPress={() => onChange(i.key)}
            accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={i.title}>
            {on && (
              <>
                <View pointerEvents="none" style={[s.cone, { borderBottomColor: accent + '2E' }]} />
                <View style={[s.cap, { backgroundColor: accent, shadowColor: accent }]} />
              </>
            )}
            <Ionicons name={i.icon} size={22} color={on ? accent : t.sub} />
            <Text numberOfLines={1} style={[s.lb, { color: on ? t.fg : t.sub }]}>{i.short || i.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', borderRadius: 36, borderWidth: 1, overflow: 'hidden', height: 72, shadowRadius: 22, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 1 },
  cone: { position: 'absolute', top: 0, width: 0, height: 72, borderLeftWidth: 30, borderRightWidth: 30, borderBottomWidth: 72, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  cap: { position: 'absolute', top: 0, width: 34, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  lb: { fontSize: 10.5, marginTop: 4, fontWeight: '600' },
});
