import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="language-picker" options={{ gestureEnabled: true }} />
      <Stack.Screen name="content-type-picker" options={{ gestureEnabled: true }} />
      <Stack.Screen name="daily-goal" options={{ gestureEnabled: true }} />
    </Stack>
  );
}
