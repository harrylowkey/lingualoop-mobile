import Constants from 'expo-constants';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';

import type { ApiResponse, ApiErrorResponse } from '../types/api';
import type { AuthTokens } from '../types/models';
import { storage } from '../utils/storage';

// ── Online manager wired to NetInfo ────────────────────────────────────
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(state.isConnected !== false);
  });
});

// ── Helpers ────────────────────────────────────────────────────────────
const API_BASE_URL: string =
  (Constants.expoConfig?.extra?.apiBaseUrl as string) ?? 'http://localhost:4000';

const NETWORK_ERROR_RESPONSE: ApiErrorResponse = {
  data: null,
  error: { message: 'Network error', code: 'NETWORK_ERROR' },
};

function getAccessToken(): string | undefined {
  return storage.getString('auth.accessToken');
}

function getRefreshToken(): string | undefined {
  return storage.getString('auth.refreshToken');
}

function storeTokens(tokens: AuthTokens): void {
  storage.set('auth.accessToken', tokens.accessToken);
  storage.set('auth.refreshToken', tokens.refreshToken);
}

function clearAuthStorage(): void {
  storage.delete('auth.accessToken');
  storage.delete('auth.refreshToken');
  storage.delete('auth.user');
}

// ── Token refresh ──────────────────────────────────────────────────────
let refreshPromise: Promise<AuthTokens | null> | null = null;

async function refreshAccessToken(): Promise<AuthTokens | null> {
  // Deduplicate concurrent refresh attempts
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async (): Promise<AuthTokens | null> => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      const json = (await res.json()) as ApiResponse<AuthTokens>;

      if (json.data) {
        storeTokens(json.data);
        return json.data;
      }

      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ── Main request function ──────────────────────────────────────────────
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;

  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    return NETWORK_ERROR_RESPONSE;
  }

  // ── Handle 401 → attempt refresh & retry ────────────────────────────
  if (res.status === 401) {
    const newTokens = await refreshAccessToken();

    if (!newTokens) {
      clearAuthStorage();

      try {
        const errorJson = (await res.json()) as ApiResponse<T>;
        return errorJson;
      } catch {
        return {
          data: null,
          error: { message: 'Unauthorized', code: 'UNAUTHORIZED' },
        };
      }
    }

    // Retry original request with new token
    try {
      const retryHeaders: Record<string, string> = {
        ...headers,
        Authorization: `Bearer ${newTokens.accessToken}`,
      };

      const retryRes = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: retryHeaders,
      });

      return (await retryRes.json()) as ApiResponse<T>;
    } catch {
      return NETWORK_ERROR_RESPONSE;
    }
  }

  // ── Normal response ─────────────────────────────────────────────────
  try {
    return (await res.json()) as ApiResponse<T>;
  } catch {
    return {
      data: null,
      error: { message: 'Invalid response', code: 'PARSE_ERROR' },
    };
  }
}
