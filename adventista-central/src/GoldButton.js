import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Press from './Press';
import { useTheme, GOLD } from './theme';

const N = 64;      // puntos para trazar el recorrido
const DOTS = 16;   // cuentas que forman la cola del destello
const LAG = 0.006; // separación entre cuentas

// Puntos (x, y) a lo largo del borde de una píldora w×h.
function path(w, h) {
  const r = h / 2, Ls = Math.max(0, w - h), P = 2 * Ls + 2 * Math.PI * r;
  const ks = [], xs = [], ys = [];
  for (let k = 0; k <= N; k++) {
    const d = (k / N) * P; let x, y;
    if (d <= Ls) { x = r + d; y = 0; }
    else if (d <= Ls + Math.PI * r) { const a = (d - Ls) / r - Math.PI / 2; x = w - r + r * Math.cos(a); y = r + r * Math.sin(a); }
    else if (d <= 2 * Ls + Math.PI * r) { x = w - r - (d - Ls - Math.PI * r); y = h; }
    else { const a = (d - 2 * Ls - Math.PI * r) / r + Math.PI / 2; x = r + r * Math.cos(a); y = r + r * Math.sin(a); }
    ks.push(k / N); xs.push(x); ys.push(y);
  }
  return { ks, xs, ys };
}

// Botón dorado. Al cargar, un destello con cola recorre su borde (border chase).
export default function GoldButton({ label, busyLabel = 'ENTRANDO…', onPress, busy }) {
  const { dark } = useTheme();
  const [sz, setSz] = useState({ w: 0, h: 0 });
  const p = useRef(new Animated.Value(0)).current;
  const show = useRef(new Animated.Value(0)).current;
  const qs = useMemo(() => Array.from({ length: DOTS }, (_, i) => Animated.modulo(Animated.add(p, 1 - i * LAG), 1)), []);

  useEffect(() => {
    Animated.timing(show, { toValue: busy ? 1 : 0, duration: 220, useNativeDriver: true }).start();
    if (!busy) return;
    p.setValue(0);
    const loop = Animated.loop(Animated.timing(p, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [busy]);

  const IN = 2; // el destello corre 2 px dentro del borde exterior
  const pts = useMemo(() => (sz.w ? path(sz.w - IN * 2, sz.h - IN * 2) : null), [sz.w, sz.h]);
  const head = dark ? '#FFF3C4' : '#B8860B';
  const tail = dark ? GOLD : '#C79A21';

  return (
    <View onLayout={(e) => setSz({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={{ padding: 5 }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: sz.h / 2, borderWidth: 1, borderColor: GOLD + '66', opacity: show }} />
      <Press onPress={onPress} disabled={busy} accessibilityRole="button" accessibilityState={{ busy }}
        style={{ backgroundColor: GOLD, borderRadius: 30, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#1A1300', fontSize: 15, fontWeight: '700', letterSpacing: 3 }}>{busy ? busyLabel : label}</Text>
        {!busy && <Ionicons name="arrow-forward" size={18} color="#1A1300" style={{ marginLeft: 10 }} />}
      </Press>
      {pts && (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, opacity: show }}>
          {qs.map((q, i) => {
            const s = 5 - i * 0.22;
            return (
              <Animated.View key={i} style={{ position: 'absolute', left: 0, top: 0, width: s, height: s, borderRadius: s, backgroundColor: i === 0 ? head : tail, opacity: 1 - i / DOTS,
                shadowColor: i === 0 ? head : tail, shadowOpacity: i < 4 ? 1 : 0, shadowRadius: 6, shadowOffset: { width: 0, height: 0 },
                transform: [
                  { translateX: q.interpolate({ inputRange: pts.ks, outputRange: pts.xs.map((v) => v + IN - s / 2) }) },
                  { translateY: q.interpolate({ inputRange: pts.ks, outputRange: pts.ys.map((v) => v + IN - s / 2) }) }] }} />
            );
          })}
        </Animated.View>
      )}
    </View>
  );
}
