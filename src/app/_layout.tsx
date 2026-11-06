import * as Notifications from 'expo-notifications';
import { Stack, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { colors } from '@/constants/colors';
import { configureNotifications } from '@/notifications/nudges';

configureNotifications();

// Opens the screen a tapped nudge points to (its data.url).
function useNotificationLinks() {
  const router = useRouter();

  useEffect(() => {
    if (Platform.OS === 'web') return;

    function open(response: Notifications.NotificationResponse | null) {
      const url = response?.notification.request.content.data?.url;
      if (typeof url === 'string' && url.startsWith('/')) router.push(url as Href);
    }

    // App opened by tapping a notification while it was closed.
    open(Notifications.getLastNotificationResponse());
    Notifications.clearLastNotificationResponse();

    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [router]);
}

export default function RootLayout() {
  useNotificationLinks();

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}
