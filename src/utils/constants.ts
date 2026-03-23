import { ContentType } from '../types/models';

export const CONTENT_TYPES: { value: ContentType; label: string; emoji: string }[] = [
  { value: 'lyrics', label: 'Lyrics', emoji: '🎵' },
  { value: 'poem', label: 'Poetry', emoji: '📜' },
  { value: 'quote', label: 'Quotes', emoji: '💬' },
  { value: 'proverb', label: 'Proverbs', emoji: '🧙' },
  { value: 'book', label: 'Books', emoji: '📖' },
  { value: 'news', label: 'News', emoji: '📰' },
  { value: 'dialogue', label: 'Dialogue', emoji: '🗣️' },
  { value: 'idiom', label: 'Idioms', emoji: '🔮' },
  { value: 'slang', label: 'Slang', emoji: '🤙' },
  { value: 'academic', label: 'Academic', emoji: '🎓' },
];

export const LANGUAGES: { code: string; name: string; flag: string }[] = [
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
];

export const DAILY_GOAL_OPTIONS = [3, 5, 10] as const;

export const PLAN_LIMITS = {
  free: {
    wordsPerDay: 5,
    maxSavedWords: 50,
  },
  pro: {
    wordsPerDay: Infinity,
    maxSavedWords: Infinity,
  },
} as const;

export const POLLING_INTERVAL_MS = 3000;
export const ENRICHMENT_TIMEOUT_MS = 30000;
export const TRANSLATION_DEBOUNCE_MS = 500;
export const BACKLOG_WARNING_THRESHOLD = 50;
export const SKIP_REAPPEAR_AFTER = 3;
export const FLIP_DURATION_MS = 400;
export const MASTERED_INTERVAL_DAYS = 21;
