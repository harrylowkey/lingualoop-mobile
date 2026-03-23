# Push Notifications

## Registration

Ask for permission after the user's **first completed review session** — not on install. Conversion rate is higher after they've experienced value.

```typescript
// Called from ReviewCardScreen after session ends
await registerForPushNotifications();
```

```typescript
// src/utils/notifications.ts
export async function registerForPushNotifications() {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return;

  const token = await Notifications.getExpoPushTokenAsync({
    projectId: Constants.expoConfig?.extra?.eas?.projectId,
  });

  await usersApi.savePushToken(token.data);
}
```

## Deep Link on Tap

```typescript
// app/_layout.tsx
Notifications.addNotificationResponseReceivedListener(response => {
  const screen = response.notification.request.content.data?.screen;
  if (screen === 'review') router.push('/review');
});
```

## Android Notification Channel

```typescript
// Register channel on Android (required for API 26+)
if (Platform.OS === 'android') {
  await Notifications.setNotificationChannelAsync('default', {
    name: 'LinguaLoop Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });
}
```

## Copy Variants

See `lingualoop-api/docs/12-notifications.md` for the 5 copy templates. The server sends the composed copy — the app just displays whatever `title` and `body` arrive in the push payload.
