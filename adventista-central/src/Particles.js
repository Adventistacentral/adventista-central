import React, { useEffect, useMemo } from 'react';
import { View, Animated, Easing, Dimensions, StyleSheet } from 'react-native';

// Puntitos que flotan despacio, cada uno en su propia dirección (sin líneas).
export default function Particles({ count = 26, color, opacity = 1 }) {
  const { width: W, height: H } = Dimensions.get('window');
  const dots = useMemo(() => Array.from({ length: count }, () => ({
    x: Math.random() * W, y: Math.random() * H, s: 2 + Math.random() * 3.5, o: 0.2 + Math.random() * 0.45,
    dx: (Math.random() - 0.5) * 170, dy: (Math.random() - 0.5) * 220, d: 7000 + Math.random() * 7000,
    tx: new Animated.Value(0), ty: new Animated.Value(0),
  })), []);
  useEffect(() => {
    const mk = (v, to, dur) => Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: to, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    const loops = dots.flatMap((d) => [mk(d.tx, d.dx, d.d), mk(d.ty, d.dy, d.d * 1.15)]);
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, []);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {dots.map((d, i) => (
        <Animated.View key={i} style={{ position: 'absolute', left: d.x, top: d.y, width: d.s, height: d.s, borderRadius: d.s, backgroundColor: color, opacity: d.o * opacity,
          shadowColor: color, shadowOpacity: 1, shadowRadius: d.s * 2, shadowOffset: { width: 0, height: 0 },
          transform: [{ translateX: d.tx }, { translateY: d.ty }] }} />
      ))}
    </View>
  );
}
