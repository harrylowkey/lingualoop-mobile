import { create } from 'zustand';

import { storage } from '../utils/storage';
import type { ContentType, UserSettings } from '../types/models';

// ── Constants ──────────────────────────────────────────────────────────
const CACHE_KEY = 'settings.cache';

const DEFAULTS: SettingsState = {
  nativeLang: 'en',
  targetLang: 'es',
  contentTypes: ['lyrics'],
  dailyGoal: 5,
  saveMode: 'auto',
  notificationsOn: false,
  notifHour: 9,
};

// ── Types ──────────────────────────────────────────────────────────────
interface SettingsState {
  nativeLang: string;
  targetLang: string;
  contentTypes: ContentType[];
  dailyGoal: 3 | 5 | 10;
  saveMode: 'ask' | 'auto' | 'off';
  notificationsOn: boolean;
  notifHour: number;
}

interface SettingsActions {
  updateFromServer: (settings: UserSettings) => void;
  hydrate: () => void;
}

type SettingsStore = SettingsState & SettingsActions;

// ── Store ──────────────────────────────────────────────────────────────
export const useSettingsStore = create<SettingsStore>()((set) => ({
  // State (defaults)
  ...DEFAULTS,

  // Actions
  updateFromServer(settings: UserSettings): void {
    const next: SettingsState = {
      nativeLang: settings.nativeLang,
      targetLang: settings.targetLang,
      contentTypes: settings.contentTypes,
      dailyGoal: settings.dailyGoal,
      saveMode: settings.saveMode,
      notificationsOn: settings.notificationsOn,
      notifHour: settings.notifHour,
    };

    storage.set(CACHE_KEY, JSON.stringify(next));
    set(next);
  },

  hydrate(): void {
    const cached = storage.getString(CACHE_KEY);

    if (cached) {
      const parsed = JSON.parse(cached) as SettingsState;
      set(parsed);
    }
    // If no cache exists, defaults are already set from initial state
  },
}));
