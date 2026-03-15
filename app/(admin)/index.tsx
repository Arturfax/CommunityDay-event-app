import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Card, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ADMIN_MENU = [
  { title: 'Korisnici', description: 'Upravljajte korisnicima i ulogama', icon: 'account-group', route: '/(admin)/users' },
  { title: 'Predavanja', description: 'Dodajte i uredite predavanja', icon: 'calendar-edit', route: '/(admin)/lectures' },
  { title: 'Stručnjaci', description: 'Dodajte stručnjake i dostupnost', icon: 'account-star', route: '/(admin)/experts' },
  { title: 'Whitelist', description: 'Upravljajte listom učesnika', icon: 'email-check', route: '/(admin)/whitelist' },
  { title: 'Prehrambeni izveštaj', description: 'Pregled alergija i preferencija', icon: 'food-fork-drink', route: '/(admin)/food-report' },
  { title: 'Rezultati glasanja', description: 'Pregled tema i broja glasova', icon: 'poll', route: '/(admin)/poll-results' },
] as const;

export default function AdminIndexScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={styles.content}>
        <Text variant="titleLarge" style={styles.title}>Admin Panel</Text>
        {ADMIN_MENU.map((item) => (
          <Card
            key={item.title}
            mode="outlined"
            style={styles.card}
            onPress={() => router.push(item.route as any)}
          >
            <Card.Content style={styles.cardContent}>
              <MaterialCommunityIcons
                name={item.icon as any}
                size={32}
                color={theme.colors.primary}
              />
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium">{item.title}</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {item.description}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color={theme.colors.onSurfaceVariant}
              />
            </Card.Content>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  title: { fontWeight: '700', marginBottom: 16 },
  card: { marginBottom: 12 },
  cardContent: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
