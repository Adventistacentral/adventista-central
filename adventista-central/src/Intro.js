import React, { useEffect, useRef } from 'react';
import { View, Image, Animated, Easing, Pressable, Dimensions } from 'react-native';
import { SERIF } from './data';
import { useTheme } from './theme';

// Intro: anillos en relieve que se cierran, el logo aparece "grabado" y se llena de color.
export default function Intro({ logo, name, accent, onDone }) {
  const { dark } = useTheme();
  const { width: W, height: H } = Dimensions.get('window');
  const S = Math.min(W, H, 520);
  const cx = W / 2, cy = H / 2 - 30;
  const p = useRef(new Animated.Value(0)).current;
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 3600, easing: Easing.linear, useNativeDriver: true }),
      Animated.delay(500),
    ]);
    anim.start(({ finished }) => { if (finished) done.current(); });
    return () => anim.stop();
  }, []);
  const at = (i, o, e) => p.interpolate({ inputRange: i, outputRange: o, extrapolate: 'clamp', easing: e || Easing.out(Easing.cubic) });

  const bg = dark ? '#141416' : '#EEF0F3';
  const fills = dark ? ['#1C1C20', '#19191C', '#161619', '#202024'] : ['#F2F3F6', '#F6F7F9', '#FBFCFD', '#FFFFFF'];
  const D = [S * 1.08, S * 0.84, S * 0.62, S * 0.4];
  const ringStyle = (i) => ({
    position: 'absolute', left: cx - D[i] / 2, top: cy - D[i] / 2, width: D[i], height: D[i], borderRadius: D[i] / 2,
    backgroundColor: fills[i], borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)',
    shadowColor: dark ? '#000' : '#8E97AA', shadowOpacity: dark ? 0.6 : 0.35, shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 8,
    opacity: at([0, 0.12, 0.62, 0.9], [0, 1, 1, 0]),
    transform: [{ scale: at([0.03 * i, 0.5, 0.9], [2.3 - i * 0.25, 1, 1.12]) }],
  });
  const sil = at([0.2, 0.4, 0.6, 0.75], [0, 0.5, 0.5, 0]);
  const L = 96;

  return (
    <Pressable onPress={() => done.current()} accessibilityLabel="Toca para omitir la introducción" style={{ flex: 1, backgroundColor: bg, overflow: 'hidden' }}>
      {[0, 1, 2, 3].map((i) => <Animated.View key={i} pointerEvents="none" style={ringStyle(i)} />)}
      {/* Halo de color en el borde del anillo exterior */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx - D[0] / 2, top: cy - D[0] / 2, width: D[0], height: D[0], borderRadius: D[0] / 2, borderWidth: 2, borderColor: accent,
        opacity: at([0, 0.2, 0.5], [0, 0.6, 0]), transform: [{ scale: at([0, 0.5], [2.3, 1]) }] }} />
      {/* Logo */}
      <View pointerEvents="none" style={{ position: 'absolute', left: cx - L / 2, top: cy - L / 2, width: L, height: L }}>
        <Animated.Image source={logo} resizeMode="contain" style={{ position: 'absolute', width: L, height: L, tintColor: dark ? '#000' : '#7C8497', opacity: sil, transform: [{ translateX: 3 }, { translateY: 4 }] }} />
        {!dark && <Animated.Image source={logo} resizeMode="contain" style={{ position: 'absolute', width: L, height: L, tintColor: '#fff', opacity: sil, transform: [{ translateX: -2 }, { translateY: -2 }] }} />}
        <Animated.Image source={logo} resizeMode="contain" style={{ width: L, height: L, opacity: at([0.55, 0.78], [0, 1]), transform: [{ scale: at([0.55, 0.85], [0.92, 1]) }] }} />
      </View>
      <Animated.Text pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: cy + 82, textAlign: 'center', color: dark ? '#C9C9CF' : '#4A4F5A', fontFamily: SERIF, fontSize: 14, letterSpacing: 5,
        opacity: at([0.76, 0.95], [0, 1]), transform: [{ translateY: at([0.76, 0.95], [8, 0]) }] }}>{name.toUpperCase()}</Animated.Text>
    </Pressable>
  );
}
