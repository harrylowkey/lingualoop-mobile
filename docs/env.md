# Environment Variables — lingualoop-mobile

## `app.config.ts`

```typescript
export default {
  expo: {
    name: 'LinguaLoop',
    slug: 'lingualoop',
    extra: {
      apiBaseUrl: process.env.API_BASE_URL ?? 'http://localhost:4000',
      posthogKey: process.env.EXPO_PUBLIC_POSTHOG_KEY ?? '',
      sentryDsn:  process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
      eas: { projectId: 'YOUR_EAS_PROJECT_ID' },
    },
  },
};
```

## `.env` (local)

```bash
API_BASE_URL=http://localhost:4000
EXPO_PUBLIC_POSTHOG_KEY=
EXPO_PUBLIC_SENTRY_DSN=
```

## `.env.production`

```bash
API_BASE_URL=https://api.lingualoop.app
EXPO_PUBLIC_POSTHOG_KEY=your_key_here
EXPO_PUBLIC_SENTRY_DSN=your_dsn_here
```

## Accessing in Code

```typescript
import Constants from 'expo-constants';
const API_BASE = Constants.expoConfig?.extra?.apiBaseUrl;
```

## Notes

- `API_BASE_URL` is the only critical variable for local dev
- Sentry and PostHog can be left blank locally — they'll no-op
- For iOS simulator: use `http://localhost:4000` (works fine)
- For Android emulator: use `http://10.0.2.2:4000` (localhost maps differently)
- For physical device: use your machine's local IP e.g. `http://192.168.x.x:4000`
