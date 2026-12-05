import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

// Pressable que se hunde un poco al tocarlo. `style` va al contenido.
export default function Press({ style, children, ...rest }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v) => Animated.timing(s, { toValue: v, duration: 90, useNativeDriver: true }).start();
  return (
    <Pressable onPressIn={() => to(0.97)} onPressOut={() => to(1)} {...rest}>
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
