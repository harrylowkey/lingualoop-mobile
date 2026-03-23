import { apiRequest } from './client';
import type { ApiResponse } from '../types/api';
import type { UserWord, ReviewResult, ReviewStats } from '../types/models';

export async function getDueWords(): Promise<ApiResponse<UserWord[]>> {
  return apiRequest<UserWord[]>('/review/due');
}

export async function submitResult(
  wordId: string,
  rating: 'easy' | 'hard',
): Promise<ApiResponse<ReviewResult>> {
  return apiRequest<ReviewResult>(`/review/${wordId}/result`, {
    method: 'POST',
    body: JSON.stringify({ rating }),
  });
}

export async function getReviewStats(): Promise<ApiResponse<ReviewStats>> {
  return apiRequest<ReviewStats>('/review/stats');
}
