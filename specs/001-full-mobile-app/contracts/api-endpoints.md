# API Endpoints Contract: LinguaLoop Mobile App

**Branch**: `001-full-mobile-app` | **Date**: 2026-03-23
**Source of truth**: `docs/api-contract.md`

This file maps each mobile app feature to the API endpoints it consumes. The full endpoint documentation is in `docs/api-contract.md`. This contract documents the **client-side usage patterns** and TanStack Query key structure.

## Endpoint-to-Feature Mapping

### Auth (US1)

| Endpoint | Method | Hook | Query Key | Mutation? |
|----------|--------|------|-----------|-----------|
| `/auth/login` | POST | `useAuth.login()` | N/A | Yes |
| `/auth/signup` | POST | `useAuth.signup()` | N/A | Yes |
| `/auth/refresh` | POST | `client.ts` (auto) | N/A | Yes (internal) |
| `/auth/logout` | POST | `useAuth.logout()` | N/A | Yes |

### Feed (US3)

| Endpoint | Method | Hook | Query Key | Mutation? |
|----------|--------|------|-----------|-----------|
| `GET /feed` | GET | `useFeed()` | `['feed', targetLang, contentTypes]` | No |
| `GET /word/:id` | GET | `useFeed.getWord(id)` | `['word', id]` | No |

### Enrichment (US4)

| Endpoint | Method | Hook | Query Key | Mutation? |
|----------|--------|------|-----------|-----------|
| `GET /word/:id/enrichment` | GET | `useEnrichment(id)` | `['enrichment', id]` | No |

Polling: `refetchInterval: 3000` when `status === 'pending'`, disabled otherwise. Timeout after 30s.

### Words (US3, US6)

| Endpoint | Method | Hook | Query Key | Mutation? |
|----------|--------|------|-----------|-----------|
| `POST /words` | POST | `useWords.save()` | Invalidates `['words']`, `['feed']` | Yes |
| `GET /words` | GET | `useWords()` | `['words', search, lang, sort]` | No |
| `GET /words/:id` | GET | `useWords.getWord(id)` | `['words', id]` | No |
| `DELETE /words/:id` | DELETE | `useWords.remove(id)` | Invalidates `['words']` | Yes |

### Translate (US6)

| Endpoint | Method | Hook | Query Key | Mutation? |
|----------|--------|------|-----------|-----------|
| `POST /translate` | POST | `useTranslate(text)` | `['translate', text, sourceLang, targetLang]` | No (query, debounced) |

### Review (US5)

| Endpoint | Method | Hook | Query Key | Mutation? |
|----------|--------|------|-----------|-----------|
| `GET /review/due` | GET | `useReview.due()` | `['review', 'due']` | No |
| `POST /review/:id/result` | POST | `useReview.submit()` | Invalidates `['review']`, `['words']` | Yes |
| `GET /review/stats` | GET | `useReview.stats()` | `['review', 'stats']` | No |

### Users (US1, US2, US7)

| Endpoint | Method | Hook | Query Key | Mutation? |
|----------|--------|------|-----------|-----------|
| `GET /users/me` | GET | `useSettings.user()` | `['user', 'me']` | No |
| `PATCH /users/settings` | PATCH | `useSettings.update()` | Invalidates `['user']`, `['feed']` | Yes |
| `POST /users/push-token` | POST | `notifications.ts` | N/A | Yes |
| `DELETE /users/account` | DELETE | `useAuth.deleteAccount()` | N/A | Yes |

## Error Handling Contract

| HTTP Status | Client Behavior | Retry? |
|-------------|----------------|--------|
| 200 | Process `data` field | N/A |
| 401 | Auto-refresh token via `/auth/refresh`. If refresh fails → logout + redirect to `/login` | Once (refresh) |
| 403 | Show upgrade prompt (plan limit reached) | No |
| 422 | Extract `error.fields` → show field-level validation errors | No |
| 5xx | Show error toast, do not crash | No |
| Network error | Show offline banner, queue mutation for retry | Yes (on reconnect) |

## Cache Invalidation Rules

| After mutation | Invalidate keys |
|---------------|-----------------|
| Save word (POST /words) | `['words']`, `['feed']`, `['review', 'stats']` |
| Delete word (DELETE /words/:id) | `['words']`, `['review', 'stats']` |
| Submit review (POST /review/:id/result) | `['review', 'due']`, `['review', 'stats']`, `['words']` |
| Update settings (PATCH /users/settings) | `['user']`, `['feed']` |
