import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettingsStore } from '../../src/store/settings.store';
import { CONTENT_TYPES } from '../../src/utils/constants';
import type { ContentType } from '../../src/types/models';

export default function ContentTypePickerScreen() {
  const [selected, setSelected] = useState<ContentType[]>([]);

  function toggleType(type: ContentType): void {
    setSelected((prev) =>
      prev.includes(type)
        ? prev.filter((t) => t !== type)
        : [...prev, type],
    );
  }

  function handleNext(): void {
    if (selected.length === 0) return;

    useSettingsStore.setState({ contentTypes: selected });
    router.push('/(onboarding)/daily-goal');
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>What content interests you?</Text>
        <Text style={styles.subtitle}>Pick at least one</Text>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {CONTENT_TYPES.map((ct) => {
          const isSelected = selected.includes(ct.value);

          return (
            <Pressable
              key={ct.value}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => toggleType(ct.value)}
            >
              <Text style={styles.emoji}>{ct.emoji}</Text>
              <Text
                style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}
              >
                {ct.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.button, selected.length === 0 && styles.buttonDisabled]}
          onPress={handleNext}
          disabled={selected.length === 0}
        >
          <Text style={styles.buttonText}>Next</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e1b4b',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
  },
  list: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  card: {
    width: '47%',
    marginHorizontal: '1.5%',
    marginBottom: 12,
    paddingVertical: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardSelected: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff',
  },
  emoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1f2937',
  },
  cardLabelSelected: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  button: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#c7d2fe',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
});
