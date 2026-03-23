export type ContentType =
  | 'lyrics'
  | 'poem'
  | 'quote'
  | 'proverb'
  | 'book'
  | 'news'
  | 'dialogue'
  | 'idiom'
  | 'slang'
  | 'academic';

export type Register =
  | 'formal'
  | 'literary'
  | 'informal'
  | 'slang'
  | 'technical'
  | 'colloquial';

export type Tone =
  | 'neutral'
  | 'positive'
  | 'negative'
  | 'poetic'
  | 'melancholic'
  | 'humorous'
  | 'serious';

export interface UserSettings {
  nativeLang: string;
  targetLang: string;
  contentTypes: ContentType[];
  dailyGoal: 3 | 5 | 10;
  saveMode: 'ask' | 'auto' | 'off';
  notificationsOn: boolean;
  notifHour: number;
  onboardingComplete: boolean;
}

export interface User {
  id: string;
  email: string;
  createdAt: string;
  settings: UserSettings;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ContentSnippet {
  id: string;
  word: string;
  translation: string;
  sentence: string;
  contentType: ContentType;
  sourceUrl: string | null;
  sourceLang: string;
  targetLang: string;
}

export interface WordEnrichment {
  status: 'pending' | 'done' | 'failed';
  translation: string;
  sourceContext: string;
  register: Register | null;
  tone: Tone | null;
  collocations: string[];
  culturalNote: string | null;
  examples: {
    casual: string;
    formal: string;
  } | null;
}

export interface UserWord {
  id: string;
  word: string;
  translation: string;
  sourceLang: string;
  targetLang: string;
  sourceSentence: string;
  sourceUrl: string | null;
  inputMethod: 'feed' | 'manual';
  savedAt: string;
  nextReviewAt: string | null;
  interval: number;
  easeFactor: number;
  enrichment?: WordEnrichment;
}

export interface ReviewStats {
  streak: number;
  totalReviewed: number;
  mastered: number;
  due: number;
}

export interface ReviewResult {
  nextReviewAt: string;
  interval: number;
  easeFactor: number;
}

export interface TranslateResponse {
  translation: string;
}
