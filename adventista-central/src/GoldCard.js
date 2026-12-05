import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import { useTheme, GOLD } from './theme';

// Cuadro liso con aura dorada que "respira" en el borde.
export default function GoldCard({ children, style }) {
  const { dark } = useTheme();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    l.start();
    return () => l.stop();
  }, []);
  const bg = dark ? '#0C0C0E' : '#FFFFFF';
  return (
    <View style={[{ width: '100%', maxWidth: 380, alignSelf: 'center' }, style]}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -3, right: -3, top: -3, bottom: -3, borderRadius: 31, backgroundColor: bg, borderWidth: 1.5, borderColor: GOLD,
        shadowColor: GOLD, shadowOpacity: 1, shadowRadius: 26, shadowOffset: { width: 0, height: 0 }, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.95] }) }} />
      <View style={{ borderRadius: 28, backgroundColor: bg, borderWidth: 1, borderColor: GOLD + '88', padding: 28, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}
