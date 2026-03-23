import type { ApiResponse } from '../types/api';
import type { User, UserSettings } from '../types/models';
import { apiRequest } from './client';

export async function getMe(): Promise<ApiResponse<User>> {
  return apiRequest<User>('/users/me');
}

export async function updateSettings(
  settings: Partial<UserSettings>,
): Promise<ApiResponse<User>> {
  return apiRequest<User>('/users/settings', {
    method: 'PATCH',
    body: JSON.stringify(settings),
  });
}

export async function savePushToken(
  token: string,
): Promise<ApiResponse<null>> {
  return apiRequest<null>('/users/push-token', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export async function deleteAccount(): Promise<ApiResponse<null>> {
  return apiRequest<null>('/users/account', {
    method: 'DELETE',
  });
}
