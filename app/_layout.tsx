import React from 'react';
import { useColorScheme } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../src/hooks/useAuth';
import { useNotifications } from '../src/hooks/useNotifications';
import { AppPaperProvider } from '../src/providers/PaperProvider';

export default function RootLayout(): React.JSX.Element {
  const colorScheme = useColorScheme();

  return (
    <AppPaperProvider>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
    </AppPaperProvider>
  );
}

function RootNavigator(): React.JSX.Element | null {
  const { isLoading } = useAuth();
  useNotifications();

  if (isLoading) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(admin)" />
      <Stack.Screen
        name="lecture/[id]"
        options={{
          headerShown: true,
          title: 'Predavanje',
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="expert/[id]"
        options={{
          headerShown: true,
          title: 'Strucnjak',
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="user/[id]"
        options={{
          headerShown: true,
          title: 'Profil',
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="edit-profile"
        options={{
          headerShown: true,
          title: 'Uredi profil',
          presentation: 'card',
        }}
      />
    </Stack>
  );
}
