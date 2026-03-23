# Quickstart: LinguaLoop Mobile App

**Branch**: `001-full-mobile-app` | **Date**: 2026-03-23

## Prerequisites

- Node.js 18+
- npm 9+
- Expo CLI (`npx expo`)
- iOS Simulator (macOS) or Android Emulator
- For physical device testing: Expo Go app installed
- Running instance of `lingualoop-api` on localhost:4000

## Setup

```bash
# Clone and install
git clone <repo-url>
cd lingualoop-mobile
git checkout 001-full-mobile-app
npm install

# Create local env file
cp .env.example .env
# Edit .env: set API_BASE_URL=http://localhost:4000
# For Android emulator: API_BASE_URL=http://10.0.2.2:4000
# For physical device: API_BASE_URL=http://<your-local-ip>:4000
```

## Run

```bash
# Start Expo dev server
npx expo start

# iOS simulator
npx expo start --ios

# Android emulator
npx expo start --android

# Physical device: scan QR code with Expo Go
```

## Verify

1. App launches and shows the login screen
2. Create account → onboarding flow completes → feed loads
3. Swipe right on a card → word saved (toast confirmation)
4. Tap focus word → enrichment panel opens as bottom sheet
5. Navigate to review tab → start session → flip card → rate Easy/Hard
6. Navigate to library → search words → add word manually
7. Navigate to profile → view streak and stats
8. Open settings → change target language → feed refreshes

## Type Check & Lint

```bash
npm run typecheck   # must pass with zero errors
npm run lint        # must pass with zero warnings
```

## Key Files

| File | Purpose |
|------|---------|
| `app/_layout.tsx` | Root layout — providers, auth gate, notification listener |
| `src/api/client.ts` | Fetch wrapper — JWT attach, refresh, error envelope |
| `src/store/auth.store.ts` | Zustand auth state — tokens, user, isLoggedIn |
| `src/hooks/useFeed.ts` | TanStack Query hook for feed cards |
| `src/components/ReviewCard.tsx` | 3D flip card with Reanimated |
| `src/components/EnrichmentPanel.tsx` | 6-layer bottom sheet |

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Network request failed" | Verify `lingualoop-api` is running and API_BASE_URL is correct |
| Android emulator can't reach localhost | Use `http://10.0.2.2:4000` instead of `localhost` |
| Push notifications don't work on simulator | Must test on physical device (iOS limitation) |
| Fonts not loading | Run `npx expo install expo-font` and restart |
