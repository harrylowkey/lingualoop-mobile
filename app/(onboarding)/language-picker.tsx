import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettingsStore } from '../../src/store/settings.store';
import { LANGUAGES } from '../../src/utils/constants';

export default function LanguagePickerScreen() {
  const [selectedLang, setSelectedLang] = useState<string | null>(null);

  function handleNext(): void {
    if (!selectedLang) return;

    useSettingsStore.setState({ targetLang: selectedLang });
    router.push('/(onboarding)/content-type-picker');
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>What language do you want to learn?</Text>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {LANGUAGES.map((lang) => {
          const isSelected = selectedLang === lang.code;

          return (
            <Pressable
              key={lang.code}
              style={[styles.langButton, isSelected && styles.langButtonSelected]}
              onPress={() => setSelectedLang(lang.code)}
            >
              <Text style={styles.flag}>{lang.flag}</Text>
              <Text
                style={[styles.langName, isSelected && styles.langNameSelected]}
              >
                {lang.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.button, !selectedLang && styles.buttonDisabled]}
          onPress={handleNext}
          disabled={!selectedLang}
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
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e1b4b',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  langButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 10,
  },
  langButtonSelected: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff',
  },
  flag: {
    fontSize: 24,
    marginRight: 12,
  },
  langName: {
    fontSize: 17,
    fontWeight: '500',
    color: '#1f2937',
  },
  langNameSelected: {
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
