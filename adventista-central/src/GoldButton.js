import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Press from './Press';

// Botón píldora dorado con círculo y flecha.
export default function GoldButton({ label, onPress, busy, disabled }) {
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityRole="button" style={{ opacity: disabled ? 0.5 : 1, borderRadius: 30, overflow: 'hidden' }}>
      <LinearGradient colors={['#F2CF6B', '#C79A21']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
        {busy ? <ActivityIndicator color="#1A1300" /> : (
          <>
            <Text style={{ color: '#1A1300', fontSize: 15, fontWeight: '700', letterSpacing: 3 }}>{label}</Text>
            <View style={{ width: 28, height: 28, borderRadius: 14, marginLeft: 14, backgroundColor: 'rgba(26,19,0,0.18)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="arrow-forward" size={15} color="#1A1300" />
            </View>
          </>
        )}
      </LinearGradient>
    </Press>
  );
}
