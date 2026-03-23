# API Contract — Mobile App

All calls go through `src/api/client.ts`. Base URL from `API_BASE_URL`.

## Auth

```
POST /auth/login
Body:    { email, password }
Returns: { data: { accessToken, refreshToken } }

POST /auth/signup
Body:    { email, password }
Returns: { data: { accessToken, refreshToken } }

POST /auth/refresh
Body:    { refreshToken }
Returns: { data: { accessToken } }

POST /auth/logout
Headers: Authorization: Bearer <token>
```

## Feed

```
GET /feed?lang=es&types=lyrics,poem&limit=10
Headers: Authorization: Bearer <token>
Returns: { data: ContentSnippet[] }

GET /word/:id
Returns: { data: ContentSnippet }

GET /word/:id/enrichment
Returns: { data: WordEnrichment | { status: 'pending' } | { status: 'failed' } }
```

If enrichment status is `pending`, poll every 3 seconds until `done` or `failed`.

## Words

```
POST /words
Body: {
  word:           string,
  translation:    string,
  sourceLang:     string,
  targetLang:     string,
  sourceSentence: string,
  sourceUrl:      string | null,
  inputMethod:    'feed' | 'manual'
}
Returns: { data: { id, word, translation, savedAt } }

GET /words?search=&lang=&sort=newest
Returns: { data: UserWord[] }

DELETE /words/:id
Returns: { data: null }

GET /words/:id
Returns: { data: UserWord & { enrichment: WordEnrichment } }
```

## Translate

```
POST /translate
Body:    { text, sourceLang, targetLang }
Returns: { data: { translation: string } }
```

Used in AddWordScreen as user types (debounced 500ms).
Translation direction: **always native → target language**.

## Review

```
GET /review/due
Returns: { data: UserWord[] }    max 50, ordered by urgency

POST /review/:id/result
Body:    { result: 'easy' | 'hard' | 'skip', timeMs: number }
Returns: { data: { nextReviewAt, interval, easeFactor } }

GET /review/stats
Returns: { data: { streak, totalReviewed, mastered, due } }
```

## Users

```
GET /users/me
Returns: { data: User & { settings: UserSettings } }

PATCH /users/settings
Body: Partial<{
  contentTypes:   string[],
  dailyGoal:      number,
  notifHour:      number,
  notificationsOn:boolean,
  saveMode:       'ask' | 'auto' | 'off'
}>
Returns: { data: UserSettings }

POST /users/push-token
Body:    { token: string }   ExponentPushToken[...]
Returns: { data: null }

DELETE /users/account
Returns: { data: null }
```

## Error Handling

| HTTP Status | Action |
|---|---|
| 401 | Auto-refresh token. If fails → logout + redirect to /login |
| 403 | Show upgrade prompt if plan limit reached |
| 422 | Show field-level validation errors |
| 5xx | Show error toast, do not crash |
| Network | Show offline banner, queue failed mutations for retry |
