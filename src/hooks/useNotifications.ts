import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { registerForPushNotifications } from '../services/notificationService';
import { useAuthStore } from '../stores/authStore';

export function useNotifications() {
  const user = useAuthStore((s) => s.user);
  const isDevSession = useAuthStore((s) => s.isDevSession);
  const router = useRouter();
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    if (!user?.uid || isDevSession) return;

    registerForPushNotifications(user.uid).catch(console.error);

    notificationListener.current =
      Notifications.addNotificationReceivedListener(() => undefined);

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as Record<string, string>;

        if (data.type === 'connection_request') {
          router.push('/(tabs)/connections');
        } else if (data.type === 'connection_accepted') {
          router.push('/(tabs)/connections');
        } else if (data.type === 'lecture_reminder' && data.lectureId) {
          router.push(`/lecture/${data.lectureId}`);
        } else if (data.type === 'poll_open' && data.lectureId) {
          router.push(`/lecture/${data.lectureId}`);
        }
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [isDevSession, user?.uid]);
}
