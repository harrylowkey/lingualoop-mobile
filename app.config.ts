import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'LinguaLoop',
  slug: 'lingualoop',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.lingualoop.app',
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    package: 'com.lingualoop.app',
  },
  plugins: [
    'expo-router',
    'expo-notifications',
    [
      '@sentry/react-native/expo',
      {
        organization: 'lingualoop',
        project: 'lingualoop-mobile',
      },
    ],
  ],
  scheme: 'lingualoop',
  extra: {
    apiBaseUrl: process.env.API_BASE_URL ?? 'http://localhost:4000',
    posthogKey: process.env.EXPO_PUBLIC_POSTHOG_KEY ?? '',
    sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
    eas: {
      projectId: '',
    },
  },
});
