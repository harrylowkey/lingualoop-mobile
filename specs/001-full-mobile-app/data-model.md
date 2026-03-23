# Data Model: LinguaLoop Complete Mobile App

**Branch**: `001-full-mobile-app` | **Date**: 2026-03-23

## Entities

All entities below represent the **client-side TypeScript interfaces** used in the mobile app. The server is the source of truth — the mobile app does not have its own database. These types map to API response shapes.

### User

```typescript
interface User {
  id: string;
  email: string;
  createdAt: string;           // ISO 8601
  settings: UserSettings;
}

interface UserSettings {
  nativeLang: string;          // ISO 639-1 (e.g., "en")
  targetLang: string;          // ISO 639-1 (e.g., "es")
  contentTypes: ContentType[]; // min 1 required
  dailyGoal: 3 | 5 | 10;
  saveMode: 'ask' | 'auto' | 'off';
  notificationsOn: boolean;
  notifHour: number;           // 0-23
  onboardingComplete: boolean;
}

type ContentType =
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
```

### AuthTokens

```typescript
interface AuthTokens {
  accessToken: string;         // JWT, short-lived
  refreshToken: string;        // long-lived, stored in mmkv
}
```

### ContentSnippet (Feed Card)

```typescript
interface ContentSnippet {
  id: string;
  word: string;                // the focus word
  translation: string;
  sentence: string;            // full sentence containing the word
  contentType: ContentType;
  sourceUrl: string | null;
  sourceLang: string;
  targetLang: string;
}
```

### UserWord (Saved Word)

```typescript
interface UserWord {
  id: string;
  word: string;
  translation: string;
  sourceLang: string;
  targetLang: string;
  sourceSentence: string;
  sourceUrl: string | null;
  inputMethod: 'feed' | 'manual';
  savedAt: string;             // ISO 8601
  nextReviewAt: string | null; // ISO 8601, null if never reviewed
  interval: number;            // days until next review
  easeFactor: number;          // SM-2 ease factor
  enrichment?: WordEnrichment; // included on detail endpoint
}
```

**State transitions** (managed server-side, reflected in client):
- New → first review scheduled (after save)
- Due → reviewed → Easy (interval extended) | Hard (interval = 1 day)
- Mastered → interval > 21 days (display-only threshold)

### WordEnrichment

```typescript
interface WordEnrichment {
  status: 'pending' | 'done' | 'failed';
  translation: string;        // Layer 1
  sourceContext: string;       // Layer 2
  register: Register | null;  // Layer 3
  tone: Tone | null;          // Layer 3
  collocations: string[];     // Layer 4, exactly 3 phrases
  culturalNote: string | null; // Layer 5, hidden when null
  examples: {                  // Layer 6
    casual: string;
    formal: string;
  } | null;
}

type Register =
  | 'formal'
  | 'literary'
  | 'informal'
  | 'slang'
  | 'technical'
  | 'colloquial';

type Tone =
  | 'neutral'
  | 'positive'
  | 'negative'
  | 'poetic'
  | 'melancholic'
  | 'humorous'
  | 'serious';
```

### ReviewStats

```typescript
interface ReviewStats {
  streak: number;
  totalReviewed: number;
  mastered: number;
  due: number;
}

interface ReviewResult {
  nextReviewAt: string;        // ISO 8601
  interval: number;
  easeFactor: number;
}
```

### TranslateResponse

```typescript
interface TranslateResponse {
  translation: string;
}
```

## API Response Envelope

All API responses follow a consistent envelope:

```typescript
interface ApiSuccess<T> {
  data: T;
  error: null;
}

interface ApiError {
  data: null;
  error: {
    message: string;
    code: string;
    fields?: Record<string, string>; // for 422 validation errors
  };
}

type ApiResponse<T> = ApiSuccess<T> | ApiError;
```

## Relationships

```
User 1──* UserWord        (user saves words)
UserWord 1──1 WordEnrichment  (each word has enrichment data)
ContentSnippet *──1 ContentType  (each snippet has a type)
User 1──1 UserSettings    (embedded in user)
User 1──1 ReviewStats     (computed server-side)
```

## Local Storage (mmkv)

| Key | Type | Purpose |
|-----|------|---------|
| `auth.accessToken` | string | JWT access token |
| `auth.refreshToken` | string | JWT refresh token |
| `auth.user` | serialized User | Cached user object for offline |
| `settings.cache` | serialized UserSettings | Cached settings for offline read |
| `feed.cache` | serialized ContentSnippet[] | Cached feed for offline read |
| `words.cache` | serialized UserWord[] | Cached library for offline read |
| `onboarding.complete` | boolean | Skip onboarding on subsequent launches |
| `notifications.prompted` | boolean | Track if push permission was already requested |
