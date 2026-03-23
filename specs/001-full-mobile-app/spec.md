# Feature Specification: LinguaLoop Complete Mobile App

**Feature Branch**: `001-full-mobile-app`
**Created**: 2026-03-23
**Status**: Draft
**Input**: User description: "Implement the complete LinguaLoop mobile app with auth, onboarding, feed with swipe cards, enrichment panel, spaced repetition review with 3D flip cards, word library with manual add, profile with streak system, push notifications, and settings."

## Clarifications

### Session 2026-03-23

- Q: How should the app behave when offline? → A: Read-only offline — cached feed cards and library words are viewable, mutations are queued for retry on reconnect.
- Q: What happens when a user saves a word that already exists in their library? → A: Silently skip the save and show a brief toast "Already saved".
- Q: What happens when a user leaves mid-review session? → A: Session resets — due queue is re-fetched on return, already-submitted results are kept server-side.
- Q: How does the `saveMode` setting affect feed behavior? → A: `auto` saves immediately on swipe-right, `ask` shows a confirmation dialog before saving, `off` disables swipe-to-save (bookmark icon still works).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Authentication & Account Access (Priority: P1)

A new user opens the app and creates an account with email and password. An existing user logs in with their credentials. The app persists their session so they remain logged in across app restarts. If their session expires, the app silently refreshes the token without interrupting the user. On logout, all local session data is cleared.

**Why this priority**: Without authentication, no other feature can function. Every API call requires a valid JWT token. This is the foundation of the entire app.

**Independent Test**: Can be fully tested by creating an account, logging out, logging back in, and verifying session persistence across app restarts.

**Acceptance Scenarios**:

1. **Given** the app is freshly installed, **When** the user opens it, **Then** they see the login screen with options to log in or sign up.
2. **Given** the user is on the signup screen, **When** they enter a valid email and password and tap "Sign Up", **Then** an account is created and they are navigated to onboarding.
3. **Given** the user is on the login screen, **When** they enter valid credentials and tap "Log In", **Then** they are authenticated and navigated to the main feed.
4. **Given** the user is logged in and their access token has expired, **When** they make any API call, **Then** the app silently refreshes the token using the refresh token and retries the request.
5. **Given** the user taps "Log Out", **When** logout completes, **Then** all tokens and local session data are cleared and they see the login screen.
6. **Given** the user enters invalid credentials, **When** they tap "Log In", **Then** they see a field-level validation error without the app crashing.

---

### User Story 2 - Onboarding Flow (Priority: P1)

After signing up, a new user is guided through a 4-step onboarding flow: a welcome screen, a target language picker, a content type selector (lyrics, poems, quotes, etc.), and a daily goal selector. These preferences are saved to the server and determine what content the user sees in their feed. Onboarding is shown only once and is skipped on subsequent logins.

**Why this priority**: Onboarding configures the feed content. Without it, the app cannot serve relevant vocabulary cards. It gates entry to the main app experience.

**Independent Test**: Can be tested by signing up a new account, completing each onboarding step, verifying preferences are saved, and confirming the user lands on the feed. On next login, onboarding is skipped.

**Acceptance Scenarios**:

1. **Given** a user has just signed up, **When** signup completes, **Then** they see the welcome screen as the first onboarding step.
2. **Given** the user is on the language picker step, **When** they select a target language, **Then** the selection is visually confirmed and they can proceed to the next step.
3. **Given** the user is on the content type picker, **When** they select at least 1 content type, **Then** they can proceed. If they select none, they cannot proceed.
4. **Given** the user is on the daily goal step, **When** they choose a goal (3, 5, or 10 words), **Then** the preference is saved.
5. **Given** onboarding is complete, **When** preferences are saved to the server, **Then** the user is navigated to the main feed tab.
6. **Given** a user who has already completed onboarding, **When** they log in again, **Then** they go directly to the main feed without seeing onboarding.

---

### User Story 3 - Daily Vocabulary Feed (Priority: P1)

A logged-in user sees a daily feed of swipeable word cards. Each card shows a content snippet (from lyrics, poems, books, etc.) with a highlighted focus word. The user can swipe right to save a word to their spaced repetition queue, swipe left to skip it (it reappears after 3 cards), tap the focus word to see the enrichment panel, or tap the bookmark icon to save directly. Pull-to-refresh fetches new content. The swipe-right save behavior respects the user's `saveMode` setting: `auto` saves immediately, `ask` shows a confirmation dialog, and `off` disables swipe-to-save (the bookmark icon remains functional). If the word is already in the user's library, the save is silently skipped and a brief "Already saved" toast is shown.

**Why this priority**: The feed is the core value proposition of LinguaLoop. It is the primary way users discover new vocabulary in context. Without it, there is no content to learn from.

**Independent Test**: Can be tested by logging in with a configured account, viewing feed cards, swiping right to save a word, swiping left to skip, tapping the focus word to open enrichment, and pulling to refresh.

**Acceptance Scenarios**:

1. **Given** a logged-in user with configured preferences, **When** they navigate to the feed tab, **Then** they see word cards matching their target language and selected content types.
2. **Given** a feed card is displayed and `saveMode` is `auto`, **When** the user swipes right, **Then** the word is saved to their SRS queue and the next card appears.
3. **Given** a feed card is displayed and `saveMode` is `ask`, **When** the user swipes right, **Then** a confirmation dialog appears before saving.
4. **Given** a feed card is displayed and `saveMode` is `off`, **When** the user swipes right, **Then** nothing happens (swipe-to-save is disabled).
5. **Given** a feed card is displayed, **When** the user swipes left, **Then** the card is skipped and reappears after 3 more cards.
6. **Given** a feed card is displayed, **When** the user taps the highlighted focus word, **Then** the enrichment panel opens as a bottom sheet.
7. **Given** the feed card has a bookmark icon, **When** the user taps it, **Then** the word is saved to their library without opening enrichment.
8. **Given** the user swipes right on a word already in their library, **When** duplicate detection fires, **Then** the save is skipped and a brief "Already saved" toast is shown.
9. **Given** the user has seen all available cards, **When** no more cards remain, **Then** they see an empty state message with a due count teaser.
10. **Given** the user is on the feed, **When** they pull down, **Then** the feed refreshes with new content.

---

### User Story 4 - Enrichment Panel (Priority: P2)

When a user taps a focus word in the feed or library, a bottom sheet opens showing a 6-layer deep dive into the word: translation, source context, register and tone badges, collocations, cultural notes, and AI-generated example sentences. If enrichment data is still being generated, skeleton loaders are shown and the app polls every 3 seconds. If enrichment fails, the user sees a graceful fallback with only translation and source context.

**Why this priority**: Enrichment is what differentiates LinguaLoop from a basic flashcard app. It provides the depth of understanding that aids retention. However, the feed can function without it (users can still save/skip words).

**Independent Test**: Can be tested by tapping a focus word, verifying all 6 layers render correctly for a completed enrichment, verifying skeleton loaders for a pending enrichment, and verifying the fallback for a failed enrichment.

**Acceptance Scenarios**:

1. **Given** enrichment data has `status: 'done'`, **When** the user taps a focus word, **Then** the bottom sheet shows all 6 layers: translation, source context, register/tone badges, collocations, cultural note, and AI examples.
2. **Given** enrichment data has `status: 'pending'`, **When** the user opens the panel, **Then** layers 1-2 show immediately and layers 3-6 show skeleton loaders, polling every 3 seconds.
3. **Given** enrichment has been pending for 30 seconds, **When** the timeout is reached, **Then** the panel shows the failed state.
4. **Given** enrichment data has `status: 'failed'`, **When** the user opens the panel, **Then** only layers 1-2 are shown with a message "Full context unavailable" and a "Report" link.
5. **Given** the collocations layer is visible, **When** the user taps a collocation chip, **Then** it searches for that phrase in the library.
6. **Given** the cultural note value is null, **When** the panel renders, **Then** the cultural note layer is hidden entirely.

---

### User Story 5 - Spaced Repetition Review (Priority: P2)

A user with saved words navigates to the review tab, sees how many words are due, their streak count, and mastery progress. They start a review session where each word appears as a 3D flip card: the front shows the word and snippet, the back shows the translation, register/tone badges, and an example sentence. After flipping, the user rates the word as Easy or Hard, which updates the SM-2 spaced repetition schedule. They can swipe up to skip a card. A progress bar tracks the session. At session end, they see a summary with streak update. If the user leaves mid-session (app backgrounded, killed, or navigated away), the session resets on return — the due queue is re-fetched and already-submitted results are preserved server-side.

**Why this priority**: Review is the retention mechanism. Without it, saved words are never reinforced. It is the second core loop after discovery (feed). However, it depends on having saved words first.

**Independent Test**: Can be tested by having at least one saved word due for review, starting a session, flipping cards, rating Easy/Hard, and verifying the session summary shows the correct stats.

**Acceptance Scenarios**:

1. **Given** a user with words due for review, **When** they navigate to the review tab, **Then** they see the due count, streak flame, mastery progress ring, and a "Start Session" button.
2. **Given** no words are due, **When** the user views the review tab, **Then** they see "All caught up!" with a confetti animation.
3. **Given** more than 50 words are due, **When** the user views the review tab, **Then** a backlog warning is shown.
4. **Given** a review session is active, **When** the user taps a card, **Then** the card flips with a 3D animation (400ms, one-way only).
5. **Given** a card is flipped to the back, **When** the user taps "Easy", **Then** the interval is extended, the ease factor is incremented, and the next card appears.
6. **Given** a card is flipped to the back, **When** the user taps "Hard", **Then** the interval resets to 1 day and the next card appears.
7. **Given** a card is showing, **When** the user swipes up, **Then** the card is skipped with no SM-2 update.
8. **Given** all cards in the session are reviewed, **When** the session ends, **Then** the user sees a completion screen with session stats and streak update.
9. **Given** the user leaves mid-session (app backgrounded or navigated away), **When** they return to the review tab, **Then** the session resets with a fresh due queue (already-submitted results are preserved).

---

### User Story 6 - Word Library & Manual Add (Priority: P3)

A user can view all their saved words in a searchable, filterable library. They can search by word text, filter by status (all, due today, mastered), and sort (newest, oldest, A-Z). Tapping a word opens its detail screen with the full enrichment panel. Swiping left on a word card allows deletion with confirmation. The user can also manually add new words by typing a word in their native language, seeing a live auto-translation (debounced at 500ms), optionally adding a source sentence, and saving.

**Why this priority**: The library provides organization and manual input, expanding the app beyond feed-only discovery. It is valuable but not essential for the core learn-and-review loop.

**Independent Test**: Can be tested by viewing the library, using search and filters, deleting a word, and adding a word manually with auto-translation.

**Acceptance Scenarios**:

1. **Given** a user with saved words, **When** they navigate to the library tab, **Then** they see a scrollable list of all saved words.
2. **Given** the library is displayed, **When** the user types in the search bar, **Then** the list filters client-side by word text.
3. **Given** the library has filter chips, **When** the user taps "Due today", **Then** only words due for review today are shown.
4. **Given** a word card in the list, **When** the user swipes left, **Then** a delete confirmation action sheet appears.
5. **Given** the user confirms deletion, **When** the action completes, **Then** the word is removed from the library and the list updates.
6. **Given** the user navigates to the add word screen, **When** they type a word in the input field, **Then** a translation appears after a 500ms debounce (native to target language direction).
7. **Given** the auto-translation has populated, **When** the user taps "Save", **Then** the word is saved with `inputMethod: 'manual'`.
8. **Given** the user taps a word card in the library, **When** the detail screen opens, **Then** it shows the full enrichment panel.

---

### User Story 7 - Profile, Streak & Settings (Priority: P3)

A user can view their profile showing their streak count with an animated flame, a weekly bar chart of words learned, and stats tiles (total saved, mastered, due today). They can share their streak via the native share sheet. In settings, they can change their native and target language, adjust content type preferences, set their daily goal, toggle push notifications, set notification time, and delete their account.

**Why this priority**: Profile and settings provide personalization and engagement reinforcement but are not required for the core learning loop.

**Independent Test**: Can be tested by viewing the profile screen, verifying stats are accurate, navigating to settings, changing a preference, and confirming the change takes effect.

**Acceptance Scenarios**:

1. **Given** a logged-in user, **When** they navigate to the profile tab, **Then** they see their streak count with animated flame, a 7-day bar chart, and stats tiles.
2. **Given** the profile is displayed, **When** the user taps "Share streak", **Then** the native share sheet opens.
3. **Given** the user navigates to settings, **When** they change the target language, **Then** the feed is re-fetched with the new language.
4. **Given** the content type grid is shown, **When** the user selects content types (minimum 1), **Then** the preferences are saved and feed content updates accordingly.
5. **Given** the daily goal slider, **When** the user selects 3, 5, or 10, **Then** the goal snaps to the selected value and is saved.
6. **Given** the notification toggle, **When** the user turns it on, **Then** push notification permission is requested (if not already granted) and the preference is saved.
7. **Given** the user taps "Delete account", **When** they confirm in the alert, **Then** their account is deleted, they are logged out, and they see the login screen.

---

### User Story 8 - Push Notifications & Deep Linking (Priority: P4)

After completing their first review session, the user is prompted for push notification permission. If granted, a push token is registered with the server. The server sends daily review reminders. When the user taps a notification, they are deep-linked to the review screen. On Android, a notification channel is configured for proper delivery.

**Why this priority**: Push notifications drive retention and habit formation but the app is fully functional without them. They depend on the review system being in place.

**Independent Test**: Can be tested by completing a review session, granting notification permission, verifying the push token is registered, and tapping a notification to verify deep link to the review screen.

**Acceptance Scenarios**:

1. **Given** the user completes their first review session, **When** the session ends, **Then** they are prompted for push notification permission.
2. **Given** the user grants permission, **When** the token is obtained, **Then** it is sent to the server via the push token endpoint.
3. **Given** the user has denied permission, **When** the session ends, **Then** no error occurs and the app continues normally.
4. **Given** the user receives a push notification, **When** they tap it, **Then** the app opens and navigates to the review screen.
5. **Given** the app is running on Android, **When** push setup occurs, **Then** a notification channel named "LinguaLoop Reminders" is created with high importance.

---

### Edge Cases

- What happens when the network is unavailable? The app enters read-only offline mode: cached feed cards and library words remain viewable, mutations are queued for retry when connectivity returns, and an offline banner is shown.
- What happens when the user swipes right on a word already in their library? The save is silently skipped and a brief "Already saved" toast is shown.
- What happens when the user leaves mid-review session? The session resets on return — the due queue is re-fetched, and already-submitted results are preserved server-side.
- What happens when the API returns a 401? The app automatically attempts token refresh. If refresh fails, the user is logged out and redirected to login.
- What happens when the API returns a 403? An upgrade prompt is shown if the user has hit a plan limit.
- What happens when the API returns a 422? Field-level validation errors are shown on the relevant form fields.
- What happens when the API returns a 5xx? An error toast is shown but the app does not crash.
- What happens when enrichment polling times out at 30 seconds? The enrichment panel shows the failed state with layers 1-2 only.
- What happens when the user has no saved words and navigates to the library? An empty state with an illustration and a prompt to discover words in the feed is shown.
- What happens when CJK characters (Japanese, Chinese, Korean) are displayed? Text rendering is verified to handle multi-byte characters correctly on both platforms.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST authenticate users via email and password, returning JWT access and refresh tokens.
- **FR-002**: System MUST automatically refresh expired access tokens using the refresh token without user intervention.
- **FR-003**: System MUST persist authentication tokens locally so users remain logged in across app restarts.
- **FR-004**: System MUST guide new users through a 4-step onboarding flow (welcome, language picker, content type picker, daily goal) before granting access to the main app.
- **FR-005**: System MUST display a feed of vocabulary cards filtered by the user's target language and selected content types.
- **FR-006**: System MUST support swipe-right to save a word and swipe-left to skip (reappearing after 3 cards). Swipe-right behavior MUST respect the user's `saveMode` setting: `auto` saves immediately, `ask` shows a confirmation dialog, `off` disables swipe-to-save (bookmark icon remains functional).
- **FR-006a**: System MUST detect duplicate words on save and silently skip the save with a brief "Already saved" toast when the word already exists in the user's library.
- **FR-007**: System MUST display a 6-layer enrichment panel (translation, source context, register/tone badges, collocations, cultural notes, AI examples) in a bottom sheet when a focus word is tapped.
- **FR-008**: System MUST show skeleton loaders and poll every 3 seconds when enrichment data is pending, with a 30-second timeout.
- **FR-009**: System MUST display a review queue with due count, streak flame, mastery progress, and a start session button.
- **FR-010**: System MUST render review cards with a one-way 3D flip animation (400ms) revealing translation, badges, and example on the back.
- **FR-011**: System MUST update the SM-2 spaced repetition schedule based on Easy (extend interval) or Hard (reset to 1 day) ratings.
- **FR-012**: System MUST provide a searchable, filterable word library with client-side search, status filters (all, due today, mastered), and sorting (newest, oldest, A-Z).
- **FR-013**: System MUST allow manual word entry with debounced auto-translation (500ms, native to target language direction).
- **FR-014**: System MUST allow word deletion with a confirmation action sheet.
- **FR-015**: System MUST display a profile screen with streak count, animated flame, weekly bar chart, and stats tiles (total saved, mastered, due today).
- **FR-016**: System MUST provide settings for language selection, content types (minimum 1 required), daily goal (3/5/10), save mode (auto/ask/off), notification toggle, notification time, and account deletion.
- **FR-017**: System MUST request push notification permission after the first completed review session (not on install).
- **FR-018**: System MUST register the push token with the server upon permission grant.
- **FR-019**: System MUST deep-link to the review screen when a push notification is tapped.
- **FR-020**: System MUST handle all API error codes gracefully: 401 (auto-refresh/logout), 403 (upgrade prompt), 422 (field errors), 5xx (error toast), network failure (offline banner + retry queue).
- **FR-021**: System MUST support read-only offline mode: cached feed cards and library words remain viewable when the network is unavailable, while mutations are queued for retry on reconnect.
- **FR-022**: System MUST reset review sessions when the user leaves mid-session (app backgrounded, killed, or navigated away), re-fetching the due queue on return while preserving already-submitted results.
- **FR-023**: System MUST provide a `saveMode` setting (`auto`, `ask`, `off`) in user preferences that controls swipe-right save behavior on feed cards.

### Key Entities

- **User**: Represents an authenticated user with email, authentication tokens, and preferences (native language, target language, content types, daily goal, notification settings, save mode).
- **ContentSnippet**: A piece of content (lyric, poem, quote, etc.) containing a focus word, the full sentence, content type, and source metadata. Displayed as a feed card.
- **UserWord**: A word saved by the user. Has the word text, translation, source/target languages, source sentence, input method (feed or manual), save timestamp, and SRS scheduling data (next review date, interval, ease factor).
- **WordEnrichment**: AI-generated deep-dive data for a word. Contains translation, register, tone, collocations (3 phrases), cultural note (nullable), and AI example sentences (casual + formal). Has a processing status (pending, done, failed).
- **ReviewSession**: A collection of due words presented for review. Tracks cards reviewed, results (easy/hard/skip), session duration, and streak impact.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete signup and onboarding in under 2 minutes.
- **SC-002**: Users can save a word from the feed in under 2 seconds (swipe-right gesture to confirmation).
- **SC-003**: The enrichment panel loads completed data within 1 second of tapping a focus word.
- **SC-004**: Review card flip animation runs at 60 frames per second with no visible stutter.
- **SC-005**: Users can complete a 10-card review session in under 3 minutes.
- **SC-006**: Manual word entry auto-translation appears within 1.5 seconds of the user stopping typing.
- **SC-007**: Library search filters the list within 200ms of keystroke on a list of 1000+ words.
- **SC-008**: 90% of users who complete onboarding interact with at least one feed card in their first session.
- **SC-009**: Users who enable push notifications maintain a 7-day streak at 2x the rate of users without notifications.
- **SC-010**: All screens render loading, error, empty, and populated states — zero blank screens or unhandled errors.

### Assumptions

- The backend API (`lingualoop-api`) is fully implemented and available at the configured `API_BASE_URL`.
- The API always returns responses in the `{ data, error }` envelope format.
- SM-2 spaced repetition algorithm calculations are handled server-side; the mobile app only submits results and displays the next review date.
- Push notification copy/content is composed server-side; the app displays whatever `title` and `body` arrive in the payload.
- TTS pronunciation playback (audio button on feed cards) is deferred to Phase 2 and is out of scope for this specification.
