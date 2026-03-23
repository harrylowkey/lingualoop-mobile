import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { storage } from './storage';
import * as usersApi from '../api/users';

export async function registerForPushNotifications(): Promise<void> {
  // Check if already prompted
  if (storage.getBoolean('notifications.prompted')) return;
  storage.set('notifications.prompted', true);

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return;

  // Android notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'LinguaLoop Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  }

  const tokenData = await Notifications.getExpoPushTokenAsync();
  await usersApi.savePushToken(tokenData.data);
}
