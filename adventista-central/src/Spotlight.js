import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Spotlight({ items, active, onChange, accent, t }) {
  return (
    <View style={[s.bar, { backgroundColor: t.bar, borderColor: accent + '55' }]}>
      {items.map((i) => {
        const on = i.key === active;
        return (
          <Pressable key={i.key} style={s.item} onPress={() => onChange(i.key)}>
            {on && (
              <>
                <LinearGradient colors={[accent + '88', accent + '00']} style={s.cone} pointerEvents="none" />
                <View style={[s.cap, { backgroundColor: accent }]} />
              </>
            )}
            <Ionicons name={i.icon} size={22} color={on ? t.fg : t.sub} />
            <Text numberOfLines={1} adjustsFontSizeToFit style={[s.lb, { color: on ? t.fg : t.sub }]}>{i.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', borderRadius: 32, borderWidth: 1, overflow: 'hidden', height: 68 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  cone: { position: 'absolute', top: 0, bottom: 0, left: 4, right: 4 },
  cap: { position: 'absolute', top: 0, width: '46%', height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  lb: { fontSize: 10, marginTop: 4, fontWeight: '600' },
});
