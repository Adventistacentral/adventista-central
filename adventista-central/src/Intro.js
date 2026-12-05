import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, Image, Animated, Easing, Pressable, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SERIF } from './data';

// Intro: túnel de luz -> destello -> haz sobre negro -> cristal con el logo.
export default function Intro({ logo, name, accent, onDone }) {
  const { width: W, height: H } = Dimensions.get('window');
  const R = Math.hypot(W, H) / 2;
  const p = useRef(new Animated.Value(0)).current;
  const done = useRef(onDone);
  done.current = onDone;

  const rays = useMemo(() => Array.from({ length: 44 }, (_, i) => ({
    a: (360 / 44) * i + (Math.random() * 6 - 3), w: 2 + Math.random() * 5,
    len: 160 + Math.random() * 240, d0: 10 + Math.random() * 60, k: 0.6 + Math.random() * 0.8,
  })), []);
  const dots = useMemo(() => Array.from({ length: 18 }, () => ({
    x: (Math.random() - 0.5) * 280, y: (Math.random() - 0.5) * 300, s: 2 + Math.random() * 3, r: 30 + Math.random() * 70,
  })), []);

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 4400, easing: Easing.linear, useNativeDriver: true }),
      Animated.delay(700),
    ]);
    anim.start(({ finished }) => { if (finished) done.current(); });
    return () => anim.stop();
  }, []);

  const at = (inR, outR, extra) => p.interpolate({ inputRange: inR, outputRange: outR, extrapolate: 'clamp', ...extra });
  const cx = W / 2, cy = H / 2 - 20;

  return (
    <Pressable onPress={() => done.current()} accessibilityLabel="Toca para omitir la introducción" style={{ flex: 1, backgroundColor: '#000', overflow: 'hidden' }}>
      {/* Túnel de rayos */}
      {rays.map((r, i) => (
        <View key={i} pointerEvents="none" style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: [{ rotate: r.a + 'deg' }] }}>
          <Animated.View style={{ position: 'absolute', left: -r.w / 2, top: 0, width: r.w, height: r.len,
            opacity: at([0, 0.06, 0.4, 0.5], [0, 0.9, 0.9, 0]),
            transform: [
              { translateY: at([0, 0.5], [r.d0, r.d0 + R * 1.3 * r.k], { easing: Easing.in(Easing.quad) }) },
              { scaleY: at([0, 0.5], [0.2, 2.2 * r.k]) }] }}>
            <LinearGradient colors={[accent + '00', accent, '#FFFFFF']} style={{ flex: 1, borderRadius: r.w }} />
          </Animated.View>
        </View>
      ))}
      {/* Destello */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: accent, opacity: at([0, 0.3, 0.44, 0.5], [0.05, 0.5, 0.95, 0]) }} />
      {/* Haz que colapsa */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx - 80, top: cy - 4, width: 160, height: 8, borderRadius: 4, backgroundColor: '#fff',
        shadowColor: accent, shadowOpacity: 1, shadowRadius: 26, shadowOffset: { width: 0, height: 0 },
        opacity: at([0.42, 0.5, 0.6, 0.68], [0, 1, 1, 0]), transform: [{ rotate: '-52deg' }, { scaleX: at([0.42, 0.6], [0.3, 1]) }] }} />
      {/* Luz desde arriba */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: cx - 75, width: 150, height: cy - 60, opacity: at([0.5, 0.7, 1], [0, 0.8, 0.5]) }}>
        <LinearGradient colors={[accent + '99', accent + '00']} style={{ flex: 1 }} />
      </Animated.View>
      {/* Resplandor en el suelo */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx - 110, top: cy + 100, width: 220, height: 24, borderRadius: 110, backgroundColor: accent,
        shadowColor: accent, shadowOpacity: 1, shadowRadius: 30, shadowOffset: { width: 0, height: 0 },
        opacity: at([0.6, 0.85], [0, 0.5]), transform: [{ scaleX: at([0.6, 0.9], [0.4, 1]) }] }} />
      {/* Partículas */}
      {dots.map((d, i) => (
        <Animated.View key={i} pointerEvents="none" style={{ position: 'absolute', left: cx + d.x, top: cy + d.y, width: d.s, height: d.s, borderRadius: d.s, backgroundColor: accent,
          opacity: at([0.6, 0.75, 1], [0, 0.9, 0.2]), transform: [{ translateY: at([0.6, 1], [0, -d.r]) }] }} />
      ))}
      {/* Cristal con el logo */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx - 85, top: cy - 85, width: 170, height: 170, borderRadius: 42, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.07)',
        alignItems: 'center', justifyContent: 'center', opacity: at([0.56, 0.7], [0, 1]), transform: [{ scale: at([0.56, 0.75], [0.8, 1]) }] }}>
        <Animated.View style={{ opacity: at([0.64, 0.8], [0, 1]) }}>
          {logo ? <Image source={logo} style={{ width: 112, height: 112 }} resizeMode="contain" /> : <Text style={{ fontFamily: SERIF, fontSize: 48, color: '#fff' }}>CD</Text>}
        </Animated.View>
      </Animated.View>
      <Animated.Text pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: cy + 140, textAlign: 'center', opacity: at([0.74, 0.9], [0, 1]), color: '#fff', fontFamily: SERIF, fontSize: 24, letterSpacing: 1 }}>{name}</Animated.Text>
    </Pressable>
  );
}
