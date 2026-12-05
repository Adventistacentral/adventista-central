import React from 'react';
import { View } from 'react-native';
import Particles from './Particles';
import { useTheme } from './theme';

export default function Backdrop({ t, accent, children }) {
  const { dark } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, overflow: 'hidden' }}>
      <Particles color={accent || (dark ? '#E0B13A' : '#B8860B')} opacity={dark ? 1 : 0.6} />
      {children}
    </View>
  );
}
