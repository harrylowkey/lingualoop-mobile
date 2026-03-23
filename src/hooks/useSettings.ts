import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import * as usersApi from '../api/users';
import { useAuthStore } from '../store/auth.store';
import { useSettingsStore } from '../store/settings.store';
import type { User, UserSettings } from '../types/models';

export function useSettings() {
  const queryClient = useQueryClient();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const settingsStore = useSettingsStore();
  const authStore = useAuthStore();

  // ── User query ──────────────────────────────────────────────────────
  const userQuery = useQuery({
    queryKey: ['user', 'me'],
    queryFn: async (): Promise<User> => {
      const response = await usersApi.getMe();

      if (response.error) {
        throw new Error(response.error.message);
      }

      return response.data;
    },
    enabled: isLoggedIn,
    select: (user: User): User => {
      // Sync server settings into Zustand store on every successful fetch
      settingsStore.updateFromServer(user.settings);
      authStore.setUser(user);
      return user;
    },
  });

  // ── Update settings mutation ────────────────────────────────────────
  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: Partial<UserSettings>) => {
      const response = await usersApi.updateSettings(settings);

      if (response.error) {
        throw new Error(response.error.message);
      }

      return response.data;
    },
    onSuccess: (user: User) => {
      settingsStore.updateFromServer(user.settings);
      authStore.setUser(user);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  // ── Convenience values from settings store ──────────────────────────
  const { nativeLang, targetLang, contentTypes, dailyGoal, saveMode } =
    useSettingsStore();

  return {
    userQuery,
    updateSettingsMutation,
    nativeLang,
    targetLang,
    contentTypes,
    dailyGoal,
    saveMode,
  };
}
