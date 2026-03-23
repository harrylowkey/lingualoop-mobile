# Implementation Plan: LinguaLoop Complete Mobile App

**Branch**: `001-full-mobile-app` | **Date**: 2026-03-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-full-mobile-app/spec.md`

## Summary

Build the complete LinguaLoop mobile app: a React Native + Expo vocabulary learning app with daily feed discovery (swipe cards), 6-layer AI enrichment panel, SM-2 spaced repetition review (3D flip cards), searchable word library with manual add, profile/streak system, settings, and push notifications. The app communicates exclusively with the `lingualoop-api` backend via a centralized fetch wrapper with JWT auth.

## Technical Context

**Language/Version**: TypeScript (strict mode) on React Native + Expo SDK 51
**Primary Dependencies**: Expo Router, TanStack Query v5, react-native-reanimated v3, @shopify/flash-list, Zustand, react-native-mmkv, expo-notifications, react-native-gesture-handler
**Storage**: react-native-mmkv for local key-value (tokens, settings cache); server-side is source of truth
**Testing**: Manual testing via Expo Go + physical devices; typecheck (`tsc --noEmit`) + ESLint
**Target Platform**: iOS + Android (from single codebase via Expo)
**Project Type**: Mobile app (React Native + Expo)
**Performance Goals**: 60 fps animations, <200ms list filtering, <1s enrichment panel load
**Constraints**: Offline read-only mode, no AsyncStorage, no FlatList, no `any` types
**Scale/Scope**: ~15 screens, ~10 API endpoints, ~20 source files under src/

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Hook-Driven Architecture | PASS | All API calls planned via hooks in `src/hooks/`, no business logic in screens |
| II. Type Safety | PASS | TypeScript strict, all API shapes will have explicit interfaces |
| III. Performance by Default | PASS | FlashList for library, reanimated for flip/swipe, mmkv for storage |
| IV. Graceful State Handling | PASS | Every screen spec requires loading/error/empty/populated states |
| V. API Client Discipline | PASS | All calls via client.ts → API modules → hooks → components chain |
| VI. Simplicity & YAGNI | PASS | No unnecessary abstractions; audio/TTS deferred to Phase 2 |

No violations. Complexity Tracking not required.

## Project Structure

### Documentation (this feature)

```text
specs/001-full-mobile-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (references docs/api-contract.md)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
app/
├── _layout.tsx                   Root layout — providers, Sentry, notifications
├── (auth)/
│   ├── _layout.tsx               Auth stack layout
│   ├── login.tsx                  Login screen
│   └── signup.tsx                 Signup screen
├── (onboarding)/
│   ├── _layout.tsx               Onboarding stack layout
│   ├── welcome.tsx               Welcome screen
│   ├── language-picker.tsx       Target language picker
│   ├── content-type-picker.tsx   Content type multi-select
│   └── daily-goal.tsx            Daily goal selector
└── (tabs)/
    ├── _layout.tsx               Bottom tab navigator
    ├── feed/
    │   ├── index.tsx             FeedScreen — swipe cards
    │   └── [id].tsx              WordDetailScreen
    ├── review/
    │   ├── index.tsx             ReviewQueueScreen
    │   └── session.tsx           ReviewCardScreen — 3D flip
    ├── library/
    │   ├── index.tsx             SavedWordsScreen
    │   ├── [id].tsx              WordDetailScreen (shared)
    │   └── add.tsx               AddWordScreen
    └── profile/
        ├── index.tsx             ProfileScreen
        └── settings.tsx          SettingsScreen

src/
├── api/
│   ├── client.ts                 Fetch wrapper — JWT, refresh, error envelope
│   ├── auth.ts                   POST /auth/login, signup, refresh, logout
│   ├── feed.ts                   GET /feed, GET /word/:id, GET /word/:id/enrichment
│   ├── words.ts                  POST/GET/DELETE /words
│   ├── review.ts                 GET /review/due, POST /review/:id/result, GET /review/stats
│   ├── users.ts                  GET /users/me, PATCH /users/settings, POST/DELETE users
│   └── translate.ts              POST /translate
├── hooks/
│   ├── useAuth.ts                Login/logout/signup + token management
│   ├── useFeed.ts                TanStack Query — feed cards
│   ├── useWords.ts               TanStack Query — saved words CRUD
│   ├── useReview.ts              TanStack Query — due queue + submit result
│   ├── useEnrichment.ts          TanStack Query — enrichment with polling
│   ├── useSettings.ts            TanStack Query — user settings
│   └── useTranslate.ts           Debounced translation hook
├── components/
│   ├── WordCard.tsx              Reusable word card (Feed + Library)
│   ├── EnrichmentPanel.tsx       6-layer bottom sheet
│   ├── ReviewCard.tsx            3D flip card
│   ├── ContentTypeBadge.tsx      Content type emoji pill
│   ├── RegisterBadge.tsx         Register colored pill
│   ├── ToneBadge.tsx             Tone colored pill
│   ├── StreakBanner.tsx           Streak count + flame animation
│   └── EmptyState.tsx            Reusable empty state
├── store/
│   ├── auth.store.ts             Zustand — user, tokens, isLoggedIn
│   └── settings.store.ts         Zustand — contentTypes, dailyGoal, saveMode
├── utils/
│   ├── notifications.ts          Push token registration + permissions
│   ├── streak.ts                 Streak calculation helpers
│   ├── format.ts                 Date, number, truncation helpers
│   └── constants.ts              CONTENT_TYPES, LANGUAGES, PLAN_LIMITS
└── types/
    ├── api.ts                    API response envelope, error types
    ├── models.ts                 User, ContentSnippet, UserWord, WordEnrichment
    └── navigation.ts             Route params
```

**Structure Decision**: Single React Native + Expo project. All source code lives under `app/` (Expo Router screens) and `src/` (business logic, hooks, components, stores). No separate backend — this app is a client-only mobile app that communicates with the external `lingualoop-api`.

## Complexity Tracking

> No constitution violations detected. No entries required.
