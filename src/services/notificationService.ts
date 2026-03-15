import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functionsClient } from './firebase';
import { COLLECTIONS } from '../utils/constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotifications(userId: string): Promise<string | null> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;

  await updateDoc(doc(db, COLLECTIONS.USERS, userId), { fcmToken: token });

  return token;
}

export async function scheduleLocalNotification(
  title: string,
  body: string,
  secondsFromNow: number = 0
): Promise<void> {
  const trigger: Notifications.NotificationTriggerInput = secondsFromNow > 0
    ? {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsFromNow,
      }
    : null;

  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger,
  });
}

export async function sendLectureReminderNotification(lectureId: string): Promise<number> {
  const callable = httpsCallable<{ lectureId: string }, { sent: number }>(
    functionsClient,
    'sendLectureReminder'
  );
  const result = await callable({ lectureId });
  return result.data.sent;
}

export async function sendPollOpenNotification(lectureId: string): Promise<number> {
  const callable = httpsCallable<{ lectureId: string }, { sent: number }>(
    functionsClient,
    'sendPollOpenNotification'
  );
  const result = await callable({ lectureId });
  return result.data.sent;
}
