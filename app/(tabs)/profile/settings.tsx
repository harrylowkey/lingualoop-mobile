import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';

import { useSettings } from '../../../src/hooks/useSettings';
import { useAuth } from '../../../src/hooks/useAuth';
import { useSettingsStore } from '../../../src/store/settings.store';
import {
  LANGUAGES,
  CONTENT_TYPES,
  DAILY_GOAL_OPTIONS,
} from '../../../src/utils/constants';
import type { ContentType } from '../../../src/types/models';

const INDIGO = '#4F46E5';
const SAVE_MODES = [
  { value: 'auto' as const, label: 'Auto' },
  { value: 'ask' as const, label: 'Ask' },
  { value: 'off' as const, label: 'Off' },
];

type ExpandableSection =
  | 'nativeLang'
  | 'targetLang'
  | null;

export default function SettingsScreen() {
  const router = useRouter();
  const { updateSettingsMutation, nativeLang, targetLang, contentTypes, dailyGoal, saveMode } =
    useSettings();
  const { logoutMutation, deleteAccountMutation } = useAuth();
  const { notificationsOn, notifHour } = useSettingsStore();

  const [expandedSection, setExpandedSection] =
    useState<ExpandableSection>(null);

  function toggleSection(section: ExpandableSection): void {
    setExpandedSection((prev) => (prev === section ? null : section));
  }

  function handleSelectLanguage(
    field: 'nativeLang' | 'targetLang',
    code: string,
  ): void {
    updateSettingsMutation.mutate({ [field]: code });
    setExpandedSection(null);
  }

  function handleToggleContentType(type: ContentType): void {
    const isSelected = contentTypes.includes(type);
    if (isSelected && contentTypes.length <= 1) return; // minimum 1
    const next = isSelected
      ? contentTypes.filter((t) => t !== type)
      : [...contentTypes, type];
    updateSettingsMutation.mutate({ contentTypes: next });
  }

  function handleSelectDailyGoal(goal: 3 | 5 | 10): void {
    updateSettingsMutation.mutate({ dailyGoal: goal });
  }

  function handleSelectSaveMode(mode: 'ask' | 'auto' | 'off'): void {
    updateSettingsMutation.mutate({ saveMode: mode });
  }

  function handleToggleNotifications(value: boolean): void {
    updateSettingsMutation.mutate({ notificationsOn: value });
  }

  function handleLogout(): void {
    logoutMutation.mutate();
  }

  function handleDeleteAccount(): void {
    Alert.alert(
      'Delete Account',
      'This action is permanent and cannot be undone. All your data will be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteAccountMutation.mutate(),
        },
      ],
    );
  }

  function getLanguageName(code: string): string {
    return LANGUAGES.find((l) => l.code === code)?.name ?? code;
  }

  function getLanguageFlag(code: string): string {
    return LANGUAGES.find((l) => l.code === code)?.flag ?? '';
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Language ─────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Language</Text>

        {/* Native Language */}
        <Pressable
          style={styles.settingRow}
          onPress={() => toggleSection('nativeLang')}
        >
          <Text style={styles.settingLabel}>Native Language</Text>
          <Text style={styles.settingValue}>
            {getLanguageFlag(nativeLang)} {getLanguageName(nativeLang)}
          </Text>
        </Pressable>
        {expandedSection === 'nativeLang' && (
          <View style={styles.langGrid}>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                style={[
                  styles.langOption,
                  nativeLang === lang.code && styles.langOptionSelected,
                ]}
                onPress={() => handleSelectLanguage('nativeLang', lang.code)}
              >
                <Text style={styles.langFlag}>{lang.flag}</Text>
                <Text
                  style={[
                    styles.langName,
                    nativeLang === lang.code && styles.langNameSelected,
                  ]}
                >
                  {lang.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Target Language */}
        <Pressable
          style={styles.settingRow}
          onPress={() => toggleSection('targetLang')}
        >
          <Text style={styles.settingLabel}>Target Language</Text>
          <Text style={styles.settingValue}>
            {getLanguageFlag(targetLang)} {getLanguageName(targetLang)}
          </Text>
        </Pressable>
        {expandedSection === 'targetLang' && (
          <View style={styles.langGrid}>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                style={[
                  styles.langOption,
                  targetLang === lang.code && styles.langOptionSelected,
                ]}
                onPress={() => handleSelectLanguage('targetLang', lang.code)}
              >
                <Text style={styles.langFlag}>{lang.flag}</Text>
                <Text
                  style={[
                    styles.langName,
                    targetLang === lang.code && styles.langNameSelected,
                  ]}
                >
                  {lang.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* ── Content Types ───────────────────────────────── */}
        <Text style={styles.sectionTitle}>Content Types</Text>
        <View style={styles.contentGrid}>
          {CONTENT_TYPES.map((ct) => {
            const isSelected = contentTypes.includes(ct.value);
            return (
              <Pressable
                key={ct.value}
                style={[
                  styles.contentOption,
                  isSelected && styles.contentOptionSelected,
                ]}
                onPress={() => handleToggleContentType(ct.value)}
              >
                <Text style={styles.contentEmoji}>{ct.emoji}</Text>
                <Text
                  style={[
                    styles.contentLabel,
                    isSelected && styles.contentLabelSelected,
                  ]}
                >
                  {ct.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ── Daily Goal ──────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Daily Goal</Text>
        <View style={styles.optionRow}>
          {DAILY_GOAL_OPTIONS.map((goal) => (
            <Pressable
              key={goal}
              style={[
                styles.optionButton,
                dailyGoal === goal && styles.optionButtonSelected,
              ]}
              onPress={() => handleSelectDailyGoal(goal)}
            >
              <Text
                style={[
                  styles.optionText,
                  dailyGoal === goal && styles.optionTextSelected,
                ]}
              >
                {goal} words
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ── Save Mode ───────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Save Mode</Text>
        <View style={styles.optionRow}>
          {SAVE_MODES.map((mode) => (
            <Pressable
              key={mode.value}
              style={[
                styles.optionButton,
                saveMode === mode.value && styles.optionButtonSelected,
              ]}
              onPress={() => handleSelectSaveMode(mode.value)}
            >
              <Text
                style={[
                  styles.optionText,
                  saveMode === mode.value && styles.optionTextSelected,
                ]}
              >
                {mode.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ── Notifications ───────────────────────────────── */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Daily Reminders</Text>
          <Switch
            value={notificationsOn}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: '#D1D5DB', true: INDIGO }}
            thumbColor="#FFFFFF"
          />
        </View>
        {notificationsOn && (
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Reminder Time</Text>
            <Text style={styles.settingValue}>
              {String(notifHour).padStart(2, '0')}:00
            </Text>
          </View>
        )}

        {/* ── Account ─────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Account</Text>
        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={logoutMutation.isPending}
        >
          <Text style={styles.logoutButtonText}>
            {logoutMutation.isPending ? 'Logging out...' : 'Log Out'}
          </Text>
        </Pressable>
        <Pressable
          style={styles.deleteButton}
          onPress={handleDeleteAccount}
          disabled={deleteAccountMutation.isPending}
        >
          <Text style={styles.deleteButtonText}>
            {deleteAccountMutation.isPending
              ? 'Deleting...'
              : 'Delete Account'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 28,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  settingValue: {
    fontSize: 15,
    color: '#6B7280',
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 6,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  langOptionSelected: {
    borderColor: INDIGO,
    backgroundColor: '#EEF2FF',
  },
  langFlag: {
    fontSize: 18,
  },
  langName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  langNameSelected: {
    color: INDIGO,
    fontWeight: '600',
  },
  contentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  contentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 6,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  contentOptionSelected: {
    borderColor: INDIGO,
    backgroundColor: '#EEF2FF',
  },
  contentEmoji: {
    fontSize: 16,
  },
  contentLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  contentLabelSelected: {
    color: INDIGO,
    fontWeight: '600',
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  optionButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonSelected: {
    borderColor: INDIGO,
    backgroundColor: '#EEF2FF',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  optionTextSelected: {
    color: INDIGO,
    fontWeight: '700',
  },
  logoutButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  logoutButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
});
