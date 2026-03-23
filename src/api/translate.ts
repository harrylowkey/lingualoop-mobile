import { apiRequest } from './client';
import type { ApiResponse } from '../types/api';
import type { TranslateResponse } from '../types/models';

export async function translate(
  text: string,
  sourceLang: string,
  targetLang: string,
): Promise<ApiResponse<TranslateResponse>> {
  return apiRequest<TranslateResponse>('/translate', {
    method: 'POST',
    body: JSON.stringify({ text, sourceLang, targetLang }),
  });
}
