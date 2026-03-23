import { apiRequest } from './client';
import type { ApiResponse } from '../types/api';
import type { UserWord } from '../types/models';

export interface SaveWordBody {
  word: string;
  translation: string;
  sourceLang: string;
  targetLang: string;
  sourceSentence: string;
  sourceUrl: string | null;
  inputMethod: 'feed' | 'manual';
}

export async function saveWord(
  body: SaveWordBody,
): Promise<ApiResponse<UserWord>> {
  return apiRequest<UserWord>('/words', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getWords(params?: {
  search?: string;
  lang?: string;
  sort?: string;
}): Promise<ApiResponse<UserWord[]>> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.lang) query.set('lang', params.lang);
  if (params?.sort) query.set('sort', params.sort);
  const qs = query.toString();
  return apiRequest<UserWord[]>(`/words${qs ? `?${qs}` : ''}`);
}

export async function getWord(
  id: string,
): Promise<ApiResponse<UserWord>> {
  return apiRequest<UserWord>(`/words/${id}`);
}

export async function deleteWord(
  id: string,
): Promise<ApiResponse<null>> {
  return apiRequest<null>(`/words/${id}`, { method: 'DELETE' });
}
