import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Text, Card, ProgressBar, ActivityIndicator, useTheme, Divider } from 'react-native-paper';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { COLLECTIONS, FOOD_PREFERENCES } from '../../src/utils/constants';

interface FoodStats {
  preference: string;
  count: number;
}

interface UserFoodEntry {
  name: string;
  preferences: string[];
  notes: string;
}

export default function FoodReportScreen() {
  const theme = useTheme();
  const [stats, setStats] = useState<FoodStats[]>([]);
  const [users, setUsers] = useState<UserFoodEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const snap = await getDocs(collection(db, COLLECTIONS.USERS));
      const allUsers = snap.docs.map((d) => d.data());
      setTotal(allUsers.length);

      const entries: UserFoodEntry[] = allUsers.map((u) => ({
        name: `${u.firstName} ${u.lastName}`,
        preferences: [...(u.foodPreferences ?? []), ...(u.allergies ?? [])],
        notes: u.foodNotes ?? '',
      }));
      setUsers(entries.filter((u) => u.preferences.length > 0 || u.notes));

      const counted = FOOD_PREFERENCES.map((pref) => ({
        preference: pref,
        count: allUsers.filter((u) =>
          (u.foodPreferences ?? []).includes(pref) || (u.allergies ?? []).includes(pref)
        ).length,
      }));
      setStats(counted.filter((s) => s.count > 0));
    }

    load().catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color={theme.colors.primary} /></View>;
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      ListHeaderComponent={
        <View style={styles.content}>
          <Text variant="titleLarge" style={styles.title}>
            Prehrambeni izveštaj
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>
            Ukupno učesnika: {total}
          </Text>

          {stats.map((stat) => (
            <View key={stat.preference} style={styles.statRow}>
              <View style={styles.statHeader}>
                <Text variant="bodyMedium">{stat.preference}</Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.primary, fontWeight: '700' }}>
                  {stat.count}
                </Text>
              </View>
              <ProgressBar
                progress={total > 0 ? stat.count / total : 0}
                color={theme.colors.primary}
                style={styles.progressBar}
              />
            </View>
          ))}

          <Divider style={{ marginVertical: 16 }} />
          <Text variant="titleMedium" style={styles.title}>
            Učesnici sa posebnim zahtevima ({users.length})
          </Text>
        </View>
      }
      data={users}
      keyExtractor={(_, idx) => String(idx)}
      renderItem={({ item }) => (
        <Card mode="outlined" style={styles.userCard}>
          <Card.Content>
            <Text variant="titleSmall">{item.name}</Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
              {item.preferences.join(', ')}
            </Text>
            {item.notes ? (
              <Text variant="bodySmall" style={{ color: theme.colors.error, marginTop: 4 }}>
                Napomena: {item.notes}
              </Text>
            ) : null}
          </Card.Content>
        </Card>
      )}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16 },
  title: { fontWeight: '700', marginBottom: 8 },
  statRow: { marginBottom: 12 },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  progressBar: { height: 8, borderRadius: 4 },
  list: { paddingBottom: 24 },
  userCard: { marginHorizontal: 16, marginBottom: 8 },
});
