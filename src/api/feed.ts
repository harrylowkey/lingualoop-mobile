import { apiRequest } from './client';
import type { ApiResponse } from '../types/api';
import type { ContentSnippet, WordEnrichment } from '../types/models';

export async function getFeed(params: {
  lang: string;
  types: string[];
}): Promise<ApiResponse<ContentSnippet[]>> {
  const query = new URLSearchParams({
    lang: params.lang,
    types: params.types.join(','),
  });
  return apiRequest<ContentSnippet[]>(`/feed?${query.toString()}`);
}

export async function getWord(
  id: string,
): Promise<ApiResponse<ContentSnippet>> {
  return apiRequest<ContentSnippet>(`/word/${id}`);
}

export async function getEnrichment(
  wordId: string,
): Promise<ApiResponse<WordEnrichment>> {
  return apiRequest<WordEnrichment>(`/word/${wordId}/enrichment`);
}
