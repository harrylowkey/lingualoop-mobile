import { create } from 'zustand';

import { storage } from '../utils/storage';
import type { User, AuthTokens } from '../types/models';

// ── Types ──────────────────────────────────────────────────────────────
interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isLoggedIn: boolean;
  isHydrated: boolean;
}

interface AuthActions {
  setAuth: (user: User, tokens: AuthTokens) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
  hydrate: () => void;
}

type AuthStore = AuthState & AuthActions & {
  readonly isOnboardingComplete: boolean;
};

// ── Store ──────────────────────────────────────────────────────────────
export const useAuthStore = create<AuthStore>()((set, get) => ({
  // State
  user: null,
  tokens: null,
  isLoggedIn: false,
  isHydrated: false,

  // Computed
  get isOnboardingComplete(): boolean {
    return get().user?.settings.onboardingComplete ?? false;
  },

  // Actions
  setAuth(user: User, tokens: AuthTokens): void {
    storage.set('auth.accessToken', tokens.accessToken);
    storage.set('auth.refreshToken', tokens.refreshToken);
    storage.set('auth.user', JSON.stringify(user));

    set({ user, tokens, isLoggedIn: true });
  },

  setUser(user: User): void {
    storage.set('auth.user', JSON.stringify(user));
    set({ user });
  },

  clearAuth(): void {
    storage.delete('auth.accessToken');
    storage.delete('auth.refreshToken');
    storage.delete('auth.user');

    set({ user: null, tokens: null, isLoggedIn: false });
  },

  hydrate(): void {
    const accessToken = storage.getString('auth.accessToken');
    const refreshToken = storage.getString('auth.refreshToken');
    const userJson = storage.getString('auth.user');

    if (accessToken && refreshToken && userJson) {
      const user = JSON.parse(userJson) as User;
      const tokens: AuthTokens = { accessToken, refreshToken };
      set({ user, tokens, isLoggedIn: true, isHydrated: true });
    } else {
      set({ isHydrated: true });
    }
  },
}));
