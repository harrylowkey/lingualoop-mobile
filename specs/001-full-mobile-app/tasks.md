# Tasks: LinguaLoop Complete Mobile App

**Input**: Design documents from `/specs/001-full-mobile-app/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api-endpoints.md

**Tests**: Not requested — test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, directory structure, and dependency installation

- [x] T001 Initialize Expo project with TypeScript strict template and configure `app.config.ts` with `API_BASE_URL`, PostHog, and Sentry env vars
- [x] T002 Install all project dependencies: `expo-router`, `@tanstack/react-query`, `react-native-reanimated`, `@shopify/flash-list`, `zustand`, `react-native-mmkv`, `expo-notifications`, `react-native-gesture-handler`, `@gorhom/bottom-sheet`, `react-native-toast-message`, `moti`, `@react-native-community/netinfo`, `react-native-confetti-cannon`, `react-native-view-shot`, `expo-sharing`, `react-native-svg`, `@sentry/react-native`, `posthog-react-native`
- [x] T003 [P] Create directory structure: `app/(auth)/`, `app/(onboarding)/`, `app/(tabs)/feed/`, `app/(tabs)/review/`, `app/(tabs)/library/`, `app/(tabs)/profile/`, `src/api/`, `src/hooks/`, `src/components/`, `src/store/`, `src/utils/`, `src/types/`
- [x] T004 [P] Define all TypeScript interfaces in `src/types/api.ts` — `ApiSuccess<T>`, `ApiError`, `ApiResponse<T>`
- [x] T005 [P] Define all TypeScript model interfaces in `src/types/models.ts` — `User`, `UserSettings`, `ContentType`, `AuthTokens`, `ContentSnippet`, `UserWord`, `WordEnrichment`, `Register`, `Tone`, `ReviewStats`, `ReviewResult`, `TranslateResponse`
- [x] T006 [P] Define route param types in `src/types/navigation.ts`
- [x] T007 [P] Create constants in `src/utils/constants.ts` — `CONTENT_TYPES`, `LANGUAGES`, `PLAN_LIMITS`, `DAILY_GOAL_OPTIONS`
- [x] T008 [P] Create format helpers in `src/utils/format.ts` — date formatting, number formatting, text truncation

**Checkpoint**: Project structure and types are in place. Foundation can begin.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Implement API fetch wrapper in `src/api/client.ts` — JWT attach from mmkv, auto-refresh on 401 via `/auth/refresh`, error envelope parsing, offline detection via `@react-native-community/netinfo`, TanStack Query `onlineManager` integration
- [x] T010 Implement Zustand auth store in `src/store/auth.store.ts` — `user`, `tokens`, `isLoggedIn`, `isOnboardingComplete`, `setAuth`, `clearAuth`, hydrate from mmkv on app start
- [x] T011 Implement Zustand settings store in `src/store/settings.store.ts` — `contentTypes`, `dailyGoal`, `saveMode`, `nativeLang`, `targetLang`, `notificationsOn`, `notifHour`, hydrate from mmkv
- [x] T012 [P] Implement auth API module in `src/api/auth.ts` — `login`, `signup`, `refresh`, `logout` functions using `apiRequest` from client.ts
- [x] T013 [P] Implement users API module in `src/api/users.ts` — `getMe`, `updateSettings`, `savePushToken`, `deleteAccount` using `apiRequest`
- [x] T014 Create root layout in `app/_layout.tsx` — wrap with `QueryClientProvider`, `GestureHandlerRootView`, Sentry init, Toast provider, auth gate (redirect to auth/tabs/onboarding based on state), notification listener for deep linking to `/review`
- [x] T015 Create `EmptyState` component in `src/components/EmptyState.tsx` — reusable empty state with illustration prop and message

**Checkpoint**: Foundation ready — auth store, API client, root layout with providers. User story implementation can begin.

---

## Phase 3: User Story 1 — Authentication & Account Access (Priority: P1) 🎯 MVP

**Goal**: Users can sign up, log in, persist sessions across restarts, and log out. Token refresh is transparent.

**Independent Test**: Create account → log out → log back in → kill app → reopen → still logged in → log out → see login screen.

### Implementation for User Story 1

- [x] T016 Implement `useAuth` hook in `src/hooks/useAuth.ts` — `login` mutation, `signup` mutation, `logout` mutation, `deleteAccount` mutation, token persistence to mmkv, auto-hydration on mount
- [x] T017 [P] [US1] Create auth stack layout in `app/(auth)/_layout.tsx` — stack navigator for login/signup
- [x] T018 [P] [US1] Create login screen in `app/(auth)/login.tsx` — email + password fields, "Log In" button, "Sign Up" link, field-level validation errors (422), loading state, error state
- [x] T019 [P] [US1] Create signup screen in `app/(auth)/signup.tsx` — email + password fields, "Sign Up" button, "Log In" link, field-level validation errors (422), loading state, navigate to onboarding on success

**Checkpoint**: User Story 1 complete. Users can create accounts and log in. Session persists across restarts.

---

## Phase 4: User Story 2 — Onboarding Flow (Priority: P1)

**Goal**: New users configure their learning preferences (language, content types, daily goal) before accessing the main app.

**Independent Test**: Sign up new account → welcome → pick language → pick content types → set daily goal → land on feed. Log out, log back in → skip onboarding, go to feed.

### Implementation for User Story 2

- [x] T020 Implement `useSettings` hook in `src/hooks/useSettings.ts` — `useQuery` for `GET /users/me`, `useMutation` for `PATCH /users/settings`, sync to settings store, invalidate `['user']` and `['feed']` on mutation
- [x] T021 [US2] Create onboarding stack layout in `app/(onboarding)/_layout.tsx` — stack navigator, no back gesture on welcome
- [x] T022 [US2] Create welcome screen in `app/(onboarding)/welcome.tsx` — welcome message, "Get Started" button, navigate to language-picker
- [x] T023 [US2] Create language picker screen in `app/(onboarding)/language-picker.tsx` — scrollable list of languages from `LANGUAGES` constant, selection highlight, "Next" button (disabled until selection)
- [x] T024 [US2] Create content type picker screen in `app/(onboarding)/content-type-picker.tsx` — grid of content types from `CONTENT_TYPES`, multi-select with minimum 1, "Next" button (disabled until ≥1 selected)
- [x] T025 [US2] Create daily goal screen in `app/(onboarding)/daily-goal.tsx` — 3/5/10 selector with visual snapping, "Start Learning" button, save all preferences via `PATCH /users/settings`, set `onboardingComplete: true`, navigate to feed

**Checkpoint**: User Story 2 complete. New users are guided through onboarding. Returning users skip it.

---

## Phase 5: User Story 3 — Daily Vocabulary Feed (Priority: P1)

**Goal**: Users discover new words in context via swipeable cards. Swipe right to save, left to skip. Tap focus word for enrichment. Pull to refresh.

**Independent Test**: Log in → see feed cards matching preferences → swipe right (word saved) → swipe left (card skipped, reappears after 3) → tap focus word (enrichment opens) → tap bookmark (word saved) → pull to refresh → empty state when no cards remain.

### Implementation for User Story 3

- [x] T026 [P] [US3] Implement feed API module in `src/api/feed.ts` — `getFeed(params)`, `getWord(id)` using `apiRequest`
- [x] T027 [P] [US3] Implement words API module in `src/api/words.ts` — `saveWord(body)`, `getWords(params)`, `getWord(id)`, `deleteWord(id)` using `apiRequest`
- [x] T028 [US3] Implement `useFeed` hook in `src/hooks/useFeed.ts` — `useQuery` with key `['feed', targetLang, contentTypes]`, pull-to-refresh support
- [x] T029 [US3] Implement `useWords` hook in `src/hooks/useWords.ts` — `useQuery` for word list with search/filter/sort, `useMutation` for save (invalidates `['words']`, `['feed']`, `['review', 'stats']`), `useMutation` for delete (invalidates `['words']`, `['review', 'stats']`), duplicate detection toast
- [x] T030 [P] [US3] Create `ContentTypeBadge` component in `src/components/ContentTypeBadge.tsx` — emoji pill (🎵 lyrics, 📖 book, 📜 poem, etc.) based on `ContentType`
- [x] T031 [US3] Create `WordCard` component in `src/components/WordCard.tsx` — displays content snippet with highlighted focus word, content type badge, bookmark icon, source sentence, swipeable via `PanGestureHandler` + `Reanimated` (swipe right = save, swipe left = skip), `saveMode` logic (auto/ask/off), "Already saved" toast on duplicate
- [x] T032 [US3] Create tab layout in `app/(tabs)/_layout.tsx` — bottom tab navigator with Feed, Review, Library, Profile tabs with icons
- [x] T033 [US3] Create feed screen in `app/(tabs)/feed/index.tsx` — renders `WordCard` stack, manages skip-reappear queue (skipped cards return after 3), pull-to-refresh, loading/error/empty states, confirmation dialog for `saveMode: 'ask'`

**Checkpoint**: User Story 3 complete. Users can discover words in context, save them, and interact with feed cards.

---

## Phase 6: User Story 4 — Enrichment Panel (Priority: P2)

**Goal**: Tapping a focus word opens a bottom sheet with 6 layers of AI-generated context. Handles pending (skeleton + polling), done, and failed states.

**Independent Test**: Tap focus word → bottom sheet opens → all 6 layers render for `done` status → skeleton loaders for `pending` → graceful fallback for `failed`.

### Implementation for User Story 4

- [x] T034 [P] [US4] Implement enrichment API module — add `getEnrichment(wordId)` to `src/api/feed.ts` (or `src/api/words.ts`) using `apiRequest`
- [x] T035 [US4] Implement `useEnrichment` hook in `src/hooks/useEnrichment.ts` — `useQuery` with key `['enrichment', id]`, `refetchInterval: 3000` when `status === 'pending'`, disabled when `done` or `failed`, 30-second timeout (stop polling + set failed)
- [x] T036 [P] [US4] Create `RegisterBadge` component in `src/components/RegisterBadge.tsx` — colored pill for register (formal/literary/informal/slang/technical/colloquial)
- [x] T037 [P] [US4] Create `ToneBadge` component in `src/components/ToneBadge.tsx` — colored pill for tone (neutral/positive/negative/poetic/melancholic/humorous/serious)
- [x] T038 [US4] Create `EnrichmentPanel` component in `src/components/EnrichmentPanel.tsx` — `@gorhom/bottom-sheet` with 6 layers: (1) translation, (2) source context, (3) register + tone badges, (4) collocation chips (tap to search library), (5) cultural note (hidden when null), (6) casual + formal AI examples. Skeleton loaders via `moti/skeleton` for pending layers. Failed state shows layers 1-2 only + "Full context unavailable" + "Report" link.
- [x] T039 [US4] Create word detail screen in `app/(tabs)/feed/[id].tsx` — displays word info + full `EnrichmentPanel`, accessible from feed card tap

**Checkpoint**: User Story 4 complete. Enrichment panel provides deep context for every word.

---

## Phase 7: User Story 5 — Spaced Repetition Review (Priority: P2)

**Goal**: Users review due words with 3D flip cards, rate Easy/Hard to update SM-2 schedule, track streak and session progress.

**Independent Test**: Have saved words due for review → navigate to review tab → see due count + streak → start session → flip card → rate Easy → flip next → rate Hard → session ends → see summary with streak update.

### Implementation for User Story 5

- [x] T040 [P] [US5] Implement review API module in `src/api/review.ts` — `getDueWords()`, `submitResult(id, rating)`, `getReviewStats()` using `apiRequest`
- [x] T041 [US5] Implement `useReview` hook in `src/hooks/useReview.ts` — `useQuery` for due queue with key `['review', 'due']`, `useQuery` for stats with key `['review', 'stats']`, `useMutation` for submit result (invalidates `['review', 'due']`, `['review', 'stats']`, `['words']`)
- [x] T042 [US5] Create `ReviewCard` component in `src/components/ReviewCard.tsx` — 3D flip card using `useSharedValue` + `withTiming` (400ms, one-way flip only). Front: word + content snippet. Back: translation + register/tone badges + 1 example sentence. Easy (green) and Hard (red) buttons on back. Swipe up to skip (no SM-2 update).
- [x] T043 [P] [US5] Create `StreakBanner` component in `src/components/StreakBanner.tsx` — streak count with animated flame (Reanimated loop), used on review queue and profile screens
- [x] T044 [US5] Create review queue screen in `app/(tabs)/review/index.tsx` — due count, streak banner, mastery progress ring, "Start Session" button. Empty state: "All caught up!" with confetti animation (`react-native-confetti-cannon`). Backlog warning when >50 due.
- [x] T045 [US5] Create review session screen in `app/(tabs)/review/session.tsx` — renders `ReviewCard` stack, progress bar, Easy/Hard buttons, swipe-up skip, session summary at end (cards reviewed, easy/hard counts, streak update). Session resets on navigate-away/background (re-fetch due queue on mount).

**Checkpoint**: User Story 5 complete. Users can review saved words with spaced repetition.

---

## Phase 8: User Story 6 — Word Library & Manual Add (Priority: P3)

**Goal**: Users browse, search, filter, and delete saved words. Users manually add words with live auto-translation.

**Independent Test**: Navigate to library → see saved words → search by text → filter by status → sort → swipe-left to delete with confirmation → navigate to add → type word → see auto-translation → save → word appears in library.

### Implementation for User Story 6

- [x] T046 [P] [US6] Implement translate API module in `src/api/translate.ts` — `translate(text, sourceLang, targetLang)` using `apiRequest`
- [x] T047 [US6] Implement `useTranslate` hook in `src/hooks/useTranslate.ts` — debounced `useQuery` with 500ms delay, query key `['translate', text, sourceLang, targetLang]`, disabled when text is empty
- [x] T048 [US6] Create saved words screen in `app/(tabs)/library/index.tsx` — `FlashList` of `WordCard` components, search bar (client-side filter), filter chips (all / due today / mastered), sort options (newest / oldest / A-Z), swipe-left to delete with action sheet confirmation, loading/error/empty states
- [x] T049 [US6] Create word detail screen in `app/(tabs)/library/[id].tsx` — word info + full `EnrichmentPanel` (reuse from US4)
- [x] T050 [US6] Create add word screen in `app/(tabs)/library/add.tsx` — native language input field, live auto-translation display (debounced 500ms), optional source sentence field, "Save" button, saves with `inputMethod: 'manual'`, navigates back on success

**Checkpoint**: User Story 6 complete. Users have full library management and manual word entry.

---

## Phase 9: User Story 7 — Profile, Streak & Settings (Priority: P3)

**Goal**: Users view their streak, weekly stats, and profile. Users configure language, content types, daily goal, notifications, and can delete their account.

**Independent Test**: Navigate to profile → see streak + flame + bar chart + stats tiles → tap "Share streak" → share sheet opens → navigate to settings → change target language → feed refreshes → toggle notifications → set daily goal → delete account → logged out.

### Implementation for User Story 7

- [x] T051 [P] [US7] Create streak calculation helpers in `src/utils/streak.ts` — streak count from review stats, weekly data transformation for bar chart
- [x] T052 [US7] Create profile screen in `app/(tabs)/profile/index.tsx` — streak banner (reuse `StreakBanner`), 7-day bar chart using `react-native-svg` (7 `<Rect>` elements), stats tiles (total saved, mastered, due today), "Share streak" button (capture via `react-native-view-shot` + `expo-sharing`), "Settings" link
- [x] T053 [US7] Create settings screen in `app/(tabs)/profile/settings.tsx` — native language picker, target language picker (change invalidates `['feed']`), content type grid (multi-select, min 1), daily goal selector (3/5/10), save mode picker (auto/ask/off), notification toggle (requests permission if turning on), notification time picker, "Log out" button, "Delete account" button with confirmation alert (calls `DELETE /users/account`, clears auth, redirects to login)

**Checkpoint**: User Story 7 complete. Users have full profile and settings management.

---

## Phase 10: User Story 8 — Push Notifications & Deep Linking (Priority: P4)

**Goal**: After first review session, prompt for push permission. Register token with server. Tapping notification deep-links to review screen.

**Independent Test**: Complete first review session → permission prompt appears → grant → token registered → receive push → tap → app opens at review screen.

### Implementation for User Story 8

- [x] T054 [US8] Implement push notification utilities in `src/utils/notifications.ts` — `registerForPushNotifications(userId)`: request permissions, get Expo push token, send to server via `POST /users/push-token`. Android: create notification channel "LinguaLoop Reminders" with high importance. Track `notifications.prompted` in mmkv to only prompt once.
- [x] T055 [US8] Integrate push prompt into review session completion in `app/(tabs)/review/session.tsx` — after first completed session (check `notifications.prompted` flag), call `registerForPushNotifications`
- [x] T056 [US8] Wire notification tap handler in `app/_layout.tsx` — on notification tap, navigate to `/review` using Expo Router

**Checkpoint**: User Story 8 complete. Push notifications drive review habit formation.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T057 [P] Integrate Sentry error reporting in `app/_layout.tsx` — init Sentry with DSN from env, wrap root with `Sentry.wrap()`
- [x] T058 [P] Integrate PostHog analytics in `app/_layout.tsx` — init PostHog with key from env, track screen views, track key events (word saved, review completed, onboarding completed)
- [x] T059 [P] Add offline banner component — show persistent banner when `netinfo` reports no connectivity, hide on reconnect
- [x] T060 Verify all screens handle loading, error, empty, and populated states (FR-020, SC-010)
- [x] T061 Verify CJK text rendering on both platforms (Japanese, Chinese, Korean characters)
- [x] T062 Run `npm run typecheck` — zero TypeScript errors
- [x] T063 Run `npm run lint` — zero lint warnings
- [x] T064 Run quickstart.md validation — verify all 8 steps pass end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 Auth (Phase 3)**: Depends on Phase 2
- **US2 Onboarding (Phase 4)**: Depends on Phase 3 (needs auth to exist)
- **US3 Feed (Phase 5)**: Depends on Phase 4 (needs onboarding to complete before feed is accessible)
- **US4 Enrichment (Phase 6)**: Depends on Phase 5 (needs feed cards to tap)
- **US5 Review (Phase 7)**: Depends on Phase 5 (needs saved words to review)
- **US6 Library (Phase 8)**: Depends on Phase 5 (needs saved words to browse). Can run in parallel with US4 and US5.
- **US7 Profile (Phase 9)**: Depends on Phase 7 (needs review stats for streak). Can run in parallel with US6.
- **US8 Notifications (Phase 10)**: Depends on Phase 7 (triggered after review session)
- **Polish (Phase 11)**: Depends on all user stories being complete

### User Story Dependencies

```
Phase 1 (Setup) → Phase 2 (Foundation)
                      ↓
                 Phase 3 (US1: Auth)
                      ↓
                 Phase 4 (US2: Onboarding)
                      ↓
                 Phase 5 (US3: Feed)
                    ↓   ↓        ↓
          Phase 6  Phase 7    Phase 8
          (US4)    (US5)      (US6)
                     ↓          ↓
                 Phase 9     (parallel)
                 (US7)
                     ↓
                 Phase 10 (US8)
                     ↓
                 Phase 11 (Polish)
```

### Within Each User Story

- API modules before hooks
- Hooks before components
- Components before screens
- Shared components (badges, cards) can be parallel with API/hooks if in different files

### Parallel Opportunities

**Phase 1**: T003–T008 can all run in parallel (different files)
**Phase 2**: T012–T013 can run in parallel (different API files)
**Phase 5**: T026–T027 can run in parallel; T030 can run parallel with T028–T029
**Phase 6**: T034, T036, T037 can run in parallel
**Phase 7**: T040 and T043 can run in parallel
**Phase 8**: T046 can run parallel with other phases
**Phase 9**: T051 can run parallel
**Phase 11**: T057–T059 can all run in parallel

---

## Parallel Example: User Story 3 (Feed)

```bash
# Parallel batch 1: API modules (different files)
Task T026: "Implement feed API module in src/api/feed.ts"
Task T027: "Implement words API module in src/api/words.ts"

# Sequential: Hooks depend on API modules
Task T028: "Implement useFeed hook in src/hooks/useFeed.ts"
Task T029: "Implement useWords hook in src/hooks/useWords.ts"

# Parallel batch 2: Components (different files, badge has no deps)
Task T030: "Create ContentTypeBadge in src/components/ContentTypeBadge.tsx"
Task T031: "Create WordCard in src/components/WordCard.tsx" (after T030)

# Sequential: Screen depends on all above
Task T032: "Create tab layout in app/(tabs)/_layout.tsx"
Task T033: "Create feed screen in app/(tabs)/feed/index.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 1–3)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: US1 Auth
4. Complete Phase 4: US2 Onboarding
5. Complete Phase 5: US3 Feed
6. **STOP and VALIDATE**: Users can sign up, onboard, and discover/save words from the feed
7. This is the minimum viable product — deploy/demo if ready

### Incremental Delivery

1. Setup + Foundation → Auth + Onboarding + Feed (MVP)
2. Add Enrichment Panel (US4) → deeper word context
3. Add Review System (US5) → spaced repetition loop complete
4. Add Library + Manual Add (US6) → full word management
5. Add Profile + Settings (US7) → personalization complete
6. Add Push Notifications (US8) → retention driver
7. Polish → production-ready

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story is independently testable at its checkpoint
- Commit after each task or logical group
- No test tasks generated — tests were not requested in the specification
- All API calls go through `src/api/client.ts` → API modules → hooks → components (never direct fetch)
- Use `FlashList` (not `FlatList`) for all scrollable lists
- Use `mmkv` (never `AsyncStorage`) for local storage
- TypeScript strict — no `any`
