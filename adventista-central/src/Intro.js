import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, Easing, Pressable, Dimensions } from 'react-native';
import { SERIF } from './data';

// Intro sobria: una línea de luz se abre, aparece el logo y el nombre.
export default function Intro({ logo, name, accent, onDone }) {
  const { width: W, height: H } = Dimensions.get('window');
  const p = useRef(new Animated.Value(0)).current;
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }),
      Animated.delay(500),
    ]);
    anim.start(({ finished }) => { if (finished) done.current(); });
    return () => anim.stop();
  }, []);
  const at = (i, o, e) => p.interpolate({ inputRange: i, outputRange: o, extrapolate: 'clamp', easing: e || Easing.out(Easing.cubic) });
  const cy = H / 2 - 30;
  return (
    <Pressable onPress={() => done.current()} accessibilityLabel="Toca para omitir la introducción" style={{ flex: 1, backgroundColor: '#111113', overflow: 'hidden' }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W / 2 - 90, top: cy + 96, width: 180, height: 1.5, backgroundColor: accent, opacity: at([0, 0.15], [0, 1]), transform: [{ scaleX: at([0, 0.4], [0, 1]) }] }} />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W / 2 - 64, top: cy - 64, width: 128, height: 128, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center', opacity: at([0.25, 0.6], [0, 1]), transform: [{ translateY: at([0.25, 0.6], [12, 0]) }, { scale: at([0.25, 0.6], [0.96, 1]) }] }}>
        {logo ? <Image source={logo} style={{ width: 92, height: 92 }} resizeMode="contain" /> : <Text style={{ fontFamily: SERIF, fontSize: 40, color: '#fff' }}>CD</Text>}
      </Animated.View>
      <Animated.Text pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: cy + 116, textAlign: 'center', color: '#ECECEE', fontFamily: SERIF, fontSize: 22, letterSpacing: 1, opacity: at([0.5, 0.85], [0, 1]), transform: [{ translateY: at([0.5, 0.85], [8, 0]) }] }}>{name}</Animated.Text>
    </Pressable>
  );
}
