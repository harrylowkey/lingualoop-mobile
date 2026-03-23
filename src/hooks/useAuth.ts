import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as authApi from '../api/auth';
import * as usersApi from '../api/users';
import { useAuthStore } from '../store/auth.store';
import { useSettingsStore } from '../store/settings.store';

interface AuthCredentials {
  email: string;
  password: string;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const authStore = useAuthStore();
  const settingsStore = useSettingsStore();

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: AuthCredentials) =>
      authApi.login(email, password),
    onSuccess: (response) => {
      if (response.data) {
        authStore.setAuth(response.data.user, response.data.tokens);
        settingsStore.updateFromServer(response.data.user.settings);
      }
    },
  });

  const signupMutation = useMutation({
    mutationFn: ({ email, password }: AuthCredentials) =>
      authApi.signup(email, password),
    onSuccess: (response) => {
      if (response.data) {
        authStore.setAuth(response.data.user, response.data.tokens);
        settingsStore.updateFromServer(response.data.user.settings);
      }
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(authStore.tokens!.refreshToken),
    onSettled: () => {
      authStore.clearAuth();
      queryClient.clear();
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => usersApi.deleteAccount(),
    onSuccess: () => {
      authStore.clearAuth();
      queryClient.clear();
    },
  });

  return {
    loginMutation,
    signupMutation,
    logoutMutation,
    deleteAccountMutation,
    user: authStore.user,
    isLoggedIn: authStore.isLoggedIn,
  };
}
