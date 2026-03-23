import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../../src/hooks/useSettings';
import { useSettingsStore } from '../../src/store/settings.store';

const GOAL_OPTIONS: {
  value: 3 | 5 | 10;
  label: string;
  description: string;
}[] = [
  { value: 3, label: 'Casual', description: 'A few minutes a day' },
  { value: 5, label: 'Regular', description: 'Build a steady habit' },
  { value: 10, label: 'Ambitious', description: 'Fast-track your learning' },
];

export default function DailyGoalScreen() {
  const [selectedGoal, setSelectedGoal] = useState<3 | 5 | 10>(5);
  const { updateSettingsMutation } = useSettings();

  async function handleStartLearning(): Promise<void> {
    const { targetLang, contentTypes } = useSettingsStore.getState();

    await updateSettingsMutation.mutateAsync({
      targetLang,
      contentTypes,
      dailyGoal: selectedGoal,
      onboardingComplete: true,
    });

    router.replace('/(tabs)/feed');
  }

  const isLoading = updateSettingsMutation.isPending;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Set your daily goal</Text>
        <Text style={styles.subtitle}>
          How many words do you want to learn per day?
        </Text>
      </View>

      <View style={styles.cards}>
        {GOAL_OPTIONS.map((option) => {
          const isSelected = selectedGoal === option.value;

          return (
            <Pressable
              key={option.value}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelectedGoal(option.value)}
            >
              <Text style={[styles.wordCount, isSelected && styles.wordCountSelected]}>
                {option.value}
              </Text>
              <Text style={[styles.wordLabel, isSelected && styles.wordLabelSelected]}>
                words / day
              </Text>
              <Text style={[styles.goalLabel, isSelected && styles.goalLabelSelected]}>
                {option.label}
              </Text>
              <Text style={styles.goalDescription}>{option.description}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Pressable
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleStartLearning}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Start Learning</Text>
          )}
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
    paddingBottom: 16,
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
  cards: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 14,
  },
  card: {
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  cardSelected: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff',
  },
  wordCount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#1f2937',
  },
  wordCountSelected: {
    color: '#4f46e5',
  },
  wordLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 6,
  },
  wordLabelSelected: {
    color: '#6366f1',
  },
  goalLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  goalLabelSelected: {
    color: '#4f46e5',
  },
  goalDescription: {
    fontSize: 14,
    color: '#9ca3af',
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
    backgroundColor: '#818cf8',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
});
