import React, { useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useTranslate } from '../../../src/hooks/useTranslate';
import { useWords } from '../../../src/hooks/useWords';
import { useSettingsStore } from '../../../src/store/settings.store';
import { LANGUAGES } from '../../../src/utils/constants';

function getLangName(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

export default function AddWordScreen() {
  const router = useRouter();
  const { nativeLang, targetLang } = useSettingsStore();
  const { saveMutation } = useWords();

  const [input, setInput] = useState('');
  const [sentence, setSentence] = useState('');

  const {
    data: translatedText,
    isLoading: isTranslating,
    isFetching: isTranslateFetching,
  } = useTranslate(input, nativeLang, targetLang);

  const canSave = input.trim().length > 0 && Boolean(translatedText) && !saveMutation.isPending;

  const handleSave = useCallback(async () => {
    if (!translatedText) return;

    try {
      const response = await saveMutation.mutateAsync({
        word: input.trim(),
        translation: translatedText,
        sourceLang: nativeLang,
        targetLang,
        sourceSentence: sentence.trim(),
        sourceUrl: null,
        inputMethod: 'manual',
      });

      if (response.data) {
        Toast.show({ type: 'success', text1: 'Word saved' });
        router.back();
      } else if (response.error) {
        Toast.show({ type: 'error', text1: response.error.message });
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to save word' });
    }
  }, [input, translatedText, nativeLang, targetLang, sentence, saveMutation, router]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Word</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.form}>
          {/* Word input */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Word in {getLangName(nativeLang)}</Text>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Type a word..."
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
            />
          </View>

          {/* Translation display */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Translation in {getLangName(targetLang)}</Text>
            <View style={styles.translationBox}>
              {input.trim().length === 0 ? (
                <Text style={styles.translationPlaceholder}>
                  Translation will appear here
                </Text>
              ) : isTranslating || isTranslateFetching ? (
                <ActivityIndicator size="small" color="#4f46e5" />
              ) : translatedText ? (
                <Text style={styles.translationResult}>{translatedText}</Text>
              ) : (
                <Text style={styles.translationPlaceholder}>
                  No translation available
                </Text>
              )}
            </View>
          </View>

          {/* Source sentence (optional) */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Example sentence (optional)</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={sentence}
              onChangeText={setSentence}
              placeholder="Add context..."
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Save button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={!canSave}
            activeOpacity={0.8}
          >
            {saveMutation.isPending ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.saveButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    color: '#4f46e5',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1e293b',
  },
  headerSpacer: {
    width: 52,
  },
  form: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  fieldGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1e293b',
  },
  multilineInput: {
    minHeight: 80,
    paddingTop: 12,
  },
  translationBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  translationPlaceholder: {
    fontSize: 15,
    color: '#94a3b8',
  },
  translationResult: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1e293b',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 12,
  },
  saveButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
