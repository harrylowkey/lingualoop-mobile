import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Tone } from '../types/models';

interface Props {
  tone: Tone;
}

const COLOR_MAP: Record<Tone, { text: string; bg: string }> = {
  neutral: { text: '#64748b', bg: '#f8fafc' },
  positive: { text: '#16a34a', bg: '#f0fdf4' },
  negative: { text: '#dc2626', bg: '#fef2f2' },
  poetic: { text: '#a855f7', bg: '#faf5ff' },
  melancholic: { text: '#6366f1', bg: '#eef2ff' },
  humorous: { text: '#f59e0b', bg: '#fffbeb' },
  serious: { text: '#1e293b', bg: '#f1f5f9' },
};

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function ToneBadge({ tone }: Props) {
  const colors = COLOR_MAP[tone];

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>
        {capitalize(tone)}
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
