import type { ApiResponse } from '../types/api';
import type { AuthTokens, User } from '../types/models';
import { apiRequest } from './client';

export async function login(
  email: string,
  password: string,
): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
  return apiRequest<{ user: User; tokens: AuthTokens }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function signup(
  email: string,
  password: string,
): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
  return apiRequest<{ user: User; tokens: AuthTokens }>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function refreshToken(
  refreshToken: string,
): Promise<ApiResponse<AuthTokens>> {
  return apiRequest<AuthTokens>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export async function logout(
  refreshToken: string,
): Promise<ApiResponse<null>> {
  return apiRequest<null>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}
