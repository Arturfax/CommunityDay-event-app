import { Stack } from 'expo-router';
import { useAuthStore } from '../../src/stores/authStore';
import { Redirect } from 'expo-router';

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user);

  if (user?.role !== 'admin') {
    return <Redirect href="/(tabs)/home" />;
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Admin Panel' }} />
      <Stack.Screen name="users" options={{ title: 'Korisnici' }} />
      <Stack.Screen name="lectures" options={{ title: 'Predavanja' }} />
      <Stack.Screen name="experts" options={{ title: 'Stručnjaci' }} />
      <Stack.Screen name="whitelist" options={{ title: 'Whitelist' }} />
      <Stack.Screen name="food-report" options={{ title: 'Prehrambeni izveštaj' }} />
      <Stack.Screen name="poll-results" options={{ title: 'Rezultati glasanja' }} />
    </Stack>
  );
}
