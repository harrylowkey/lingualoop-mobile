# LinguaLoop Mobile — CLAUDE.md

> **Read this file first on every session.**
> This is the React Native + Expo repo (`lingualoop-mobile`).
> For API contract details, open the linked docs in `docs/`.

---

## What This Repo Is

React Native + Expo mobile app. The primary review surface for LinguaLoop.

- Daily vocabulary feed — words inside rich content snippets (lyrics, poems, books...)
- Context enrichment panel — 6-layer AI-powered word deep-dive
- Spaced repetition review — SM-2 algorithm, 3D flip cards
- Library — all saved words, searchable
- Manual word input — add words without the Chrome extension
- Push notifications — daily streak reminders
- Streak system — habit loop

**This repo does NOT contain:** the API, the Chrome extension, or any server-side logic.
All data goes to `API_BASE_URL` (lingualoop-api).

---

## Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | React Native + Expo SDK 51 | iOS + Android from one codebase |
| Language | TypeScript strict | No `any` |
| Navigation | Expo Router (file-based) | Stack + Tabs |
| Data fetching | TanStack Query v5 | All API calls via hooks |
| Animations | react-native-reanimated v3 | Card flip, transitions |
| Lists | @shopify/flash-list | High-performance word lists |
| State | Zustand | Auth + user settings global state |
| Local storage | react-native-mmkv | Fast key-value (replaces AsyncStorage) |
| Push notifications | expo-notifications | Registration + handling |
| Audio (Phase 2) | expo-av | Pronunciation playback |
| Analytics | PostHog (`posthog-react-native`) | Event tracking |
| Errors | Sentry (`@sentry/react-native`) | Crash reporting |
| HTTP client | Custom fetch wrapper | JWT attach + refresh + error handling |

---

## Project Structure

```
app/                              Expo Router file-based navigation
  _layout.tsx                     Root layout — providers, Sentry init
  (auth)/
    login.tsx
    signup.tsx
  (onboarding)/
    welcome.tsx
    language-picker.tsx
    content-type-picker.tsx
    daily-goal.tsx
  (tabs)/
    _layout.tsx                   Bottom tab navigator
    feed/
      index.tsx                   FeedScreen — daily swipe cards
      [id].tsx                    WordDetailScreen — enrichment panel
    review/
      index.tsx                   ReviewQueueScreen
      session.tsx                 ReviewCardScreen — 3D flip
    library/
      index.tsx                   SavedWordsScreen
      [id].tsx                    WordDetailScreen (shared)
      add.tsx                     AddWordScreen
    profile/
      index.tsx                   ProfileScreen — streak + stats
      settings.tsx                SettingsScreen

src/
  api/
    client.ts                     Fetch wrapper — JWT attach, refresh, error envelope
    auth.ts                       Auth API calls
    words.ts                      Words API calls
    feed.ts                       Feed API calls
    review.ts                     Review API calls
    users.ts                      User + settings API calls
    translate.ts                  Translate API call

  hooks/
    useAuth.ts                    Auth state + login/logout/signup
    useFeed.ts                    TanStack Query — feed cards
    useWords.ts                   TanStack Query — saved words CRUD
    useReview.ts                  TanStack Query — due queue + submit result
    useEnrichment.ts              TanStack Query — enrichment panel data
    useSettings.ts                TanStack Query — user settings
    useTranslate.ts               Debounced translation (AddWordScreen)

  components/
    WordCard.tsx                  Reusable word card (Feed + Library)
    EnrichmentPanel.tsx           6-layer enrichment panel (sheet)
    ReviewCard.tsx                3D flip card with Easy/Hard buttons
    ContentTypeBadge.tsx          🎵 📖 📜 emoji badge pill
    RegisterBadge.tsx             Formal/Casual/Literary colored pill
    ToneBadge.tsx                 Poetic/Neutral/Melancholic colored pill
    StreakBanner.tsx              Streak count + flame animation
    EmptyState.tsx                Reusable empty state with illustration

  store/
    auth.store.ts                 Zustand — user, tokens, isLoggedIn
    settings.store.ts             Zustand — contentTypes, dailyGoal, saveMode

  utils/
    notifications.ts              Push token registration + permission request
    streak.ts                     Streak calculation helpers
    format.ts                     Date, number, truncation helpers
    constants.ts                  CONTENT_TYPES, LANGUAGES, PLAN_LIMITS
```

---

## Navigation Structure

```
Root Stack
  ├── (auth) — shown when not logged in
  │     ├── /login
  │     └── /signup
  │
  ├── (onboarding) — shown after signup, before main app
  │     ├── /welcome
  │     ├── /language-picker
  │     ├── /content-type-picker
  │     └── /daily-goal
  │
  └── (tabs) — main app (shown when logged in + onboarding done)
        ├── /feed          FeedScreen + /feed/:id
        ├── /review        ReviewQueueScreen + /review/session
        ├── /library       SavedWordsScreen + /library/:id + /library/add
        └── /profile       ProfileScreen + /profile/settings
```

---

## API Client Pattern

All API calls go through `src/api/client.ts`.

```typescript
// src/api/client.ts
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T; error: null } | { data: null; error: ApiError }> {
  const token = await getValidToken();  // from mmkv + auto-refresh

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const json = await res.json();
  return json; // API always returns { data, error } envelope
}
```

TanStack Query hooks wrap this:
```typescript
// src/hooks/useFeed.ts
export function useFeed() {
  const { targetLang, contentTypes } = useSettingsStore();
  return useQuery({
    queryKey: ['feed', targetLang, contentTypes],
    queryFn: () => feedApi.getFeed({ lang: targetLang, types: contentTypes }),
  });
}
```

---

## Key Component Behaviours

### FeedScreen
- Swipe right → save to SRS (`POST /words`)
- Swipe left → skip (reappears after 3 cards)
- Tap focus word → open EnrichmentPanel (bottom sheet)
- Bookmark icon → save to library
- Pull to refresh

### ReviewCardScreen
- Front: word + content snippet
- Back: translation + register/tone badges + 1 example sentence
- Tap card → 3D flip (react-native-reanimated `useSharedValue + withTiming`)
- Easy (green) / Hard (red) buttons → `POST /review/:id/result`
- Swipe up → skip

### EnrichmentPanel
- Bottom sheet (not full screen)
- Shows all 6 layers — see `docs/enrichment-panel.md`
- If `status = 'pending'` → show skeleton loader, poll every 3s until done
- If `status = 'failed'` → show "Details unavailable" gracefully

### AddWordScreen
- Translation direction: **always native → target language**
- Debounce `POST /translate` by 500ms as user types
- `inputMethod: 'manual'` in POST /words body

---

## Push Notification Setup

Request permission **after first completed review session** — not on install.

```typescript
// src/utils/notifications.ts
export async function registerForPushNotifications(userId: string) {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;

  const token = await Notifications.getExpoPushTokenAsync();
  await usersApi.savePushToken(token.data);
}
```

Tap on notification → deep link to `/review`.

---

## Coding Rules

### Always
- TypeScript strict mode — no `any`
- All API calls via hooks in `src/hooks/` — no direct fetch in components
- Use `FlashList` (not `FlatList`) for all scrollable word lists
- Handle loading, error, and empty states for every screen
- Use `mmkv` for local storage — never `AsyncStorage`
- Invalidate TanStack Query cache after mutations (save word, review result)

### Never
- No business logic in screen components — logic belongs in hooks
- No direct `fetch` calls in components
- No `AsyncStorage` — use `mmkv`
- No `console.log` in production — use `logger` utility or Sentry

### Platform Notes
```
iOS:    Test push notifications on real device (not simulator)
Android: Test notification channels on API 33+
Both:   Test CJK text rendering (Japanese, Chinese, Korean)
```

---

## Environment Variables

```bash
# app.config.ts
API_BASE_URL=http://localhost:4000        # points to lingualoop-api
EXPO_PUBLIC_POSTHOG_KEY=
EXPO_PUBLIC_SENTRY_DSN=
```

See `docs/env.md` for full details.

---

## Running Locally

```bash
npm install

# Start Expo dev server
npx expo start

# iOS simulator
npx expo start --ios

# Android emulator
npx expo start --android

# Run on physical device
npx expo start        # then scan QR with Expo Go app

# Type check
npm run typecheck

# Lint
npm run lint
```

---

## Build Order

```
Phase 1 — Foundation
  1. src/api/client.ts                  Fetch wrapper + token management
  2. src/store/auth.store.ts            Zustand auth state
  3. app/(auth)/login.tsx + signup.tsx  Auth screens
  4. src/api/users.ts + useSettings     Settings hook
  5. app/(onboarding)/                  4-screen onboarding flow

Phase 2 — Core Feed
  6. src/api/feed.ts + useFeed          Feed query hook
  7. src/components/WordCard.tsx        Reusable card
  8. src/components/ContentTypeBadge   Badge components
  9. app/(tabs)/feed/index.tsx          FeedScreen with swipe
  10. src/components/EnrichmentPanel   6-layer panel

Phase 3 — Review
  11. src/api/review.ts + useReview    Review hooks
  12. src/components/ReviewCard.tsx    3D flip card
  13. app/(tabs)/review/               Queue + session screens
  14. src/utils/notifications.ts       Push registration

Phase 4 — Library & Profile
  15. src/api/words.ts + useWords      Words CRUD hooks
  16. app/(tabs)/library/             All 3 library screens
  17. app/(tabs)/profile/             Profile + settings screens

Phase 5 — Polish
  18. Sentry + PostHog integration
  19. Empty states + error states
  20. App Store + Play Store submission
```

---

## Docs Index

| File | Contents |
|---|---|
| `docs/api-contract.md` | All API endpoints this app calls |
| `docs/screens.md` | Every screen — elements, states, behaviours |
| `docs/enrichment-panel.md` | 6-layer panel spec + loading states |
| `docs/review-card.md` | 3D flip animation implementation |
| `docs/notifications.md` | Push setup, deep links, copy variants |
| `docs/env.md` | Environment variables |
| `docs/build-and-release.md` | App Store + Play Store checklist |

---

## Related Repos

| Repo | What it is |
|---|---|
| `lingualoop-api` | NestJS backend — source of truth for API contract |
| `lingualoop-extension` | Chrome Extension (Manifest V3) |

---

*lingualoop-mobile · React Native + Expo · v1.0 · March 2026*
