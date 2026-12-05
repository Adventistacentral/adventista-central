import React, { useEffect, useRef } from 'react';
import { View, Pressable, Animated, Easing, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, TOP } from './theme';

// Un solo botón: muestra el modo actual y al tocarlo cambia al otro.
export default function ThemeToggle({ accent }) {
  const { dark, toggle, t } = useTheme();
  const a = accent || t.accent;
  const spin = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    spin.setValue(0);
    Animated.timing(spin, { toValue: 1, duration: 450, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
  }, [dark]);
  const onPress = (e) => {
    const n = e && e.nativeEvent;
    toggle(n && n.pageX != null ? n.pageX : Dimensions.get('window').width - 44, n && n.pageY != null ? n.pageY : TOP + 20);
  };
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      style={{ position: 'absolute', top: TOP - 4, right: 20, zIndex: 50, width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: a + '66', backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: 0, width: 20, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: a, shadowColor: a, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }} />
      <Animated.View style={{ opacity: spin, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['-120deg', '0deg'] }) }, { scale: spin.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
        <Ionicons name={dark ? 'moon' : 'sunny'} size={22} color={a} />
      </Animated.View>
    </Pressable>
  );
}
