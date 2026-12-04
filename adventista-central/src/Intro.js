import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SERIF } from './data';

// Intro tipo "haz de luz": cae la luz, aparece el logo en un cristal y brilla debajo.
export default function Intro({ logo, name, accent, onDone }) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 2200, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(900),
    ]).start(onDone);
  }, []);
  const beam = p.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 0.55] });
  const tile = p.interpolate({ inputRange: [0.3, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const scale = tile.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] });
  return (
    <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', top: 0, width: 150, height: '55%', opacity: beam }}>
        <LinearGradient colors={[accent + 'AA', accent + '00']} style={{ flex: 1 }} />
      </Animated.View>
      <Animated.View style={{ opacity: tile, transform: [{ scale }], width: 168, height: 168, borderRadius: 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' }}>
        {logo
          ? <Image source={logo} style={{ width: 112, height: 112 }} resizeMode="contain" />
          : <Text style={{ fontFamily: SERIF, fontSize: 48, color: '#fff' }}>CD</Text>}
      </Animated.View>
      <Animated.View style={{ opacity: tile, width: 190, height: 3, marginTop: 26, borderRadius: 2, backgroundColor: accent, shadowColor: accent, shadowOpacity: 1, shadowRadius: 18, shadowOffset: { width: 0, height: 0 } }} />
      <Animated.Text style={{ opacity: tile, marginTop: 28, color: '#fff', fontFamily: SERIF, fontSize: 24, letterSpacing: 1 }}>{name}</Animated.Text>
    </View>
  );
}
