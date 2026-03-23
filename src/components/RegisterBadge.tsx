import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Register } from '../types/models';

interface Props {
  register: Register;
}

const COLOR_MAP: Record<Register, { text: string; bg: string }> = {
  formal: { text: '#2563eb', bg: '#eff6ff' },
  literary: { text: '#7c3aed', bg: '#f5f3ff' },
  informal: { text: '#16a34a', bg: '#f0fdf4' },
  slang: { text: '#ea580c', bg: '#fff7ed' },
  technical: { text: '#475569', bg: '#f8fafc' },
  colloquial: { text: '#0891b2', bg: '#ecfeff' },
};

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function RegisterBadge({ register }: Props) {
  const colors = COLOR_MAP[register];

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>
        {capitalize(register)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
