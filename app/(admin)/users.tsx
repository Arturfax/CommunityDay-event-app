import React, { useEffect, useState } from 'react';
import { FlatList, View, StyleSheet } from 'react-native';
import { Text, Card, Avatar, Chip, ActivityIndicator, useTheme, Searchbar } from 'react-native-paper';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { COLLECTIONS } from '../../src/utils/constants';
import { getFlagEmoji, getInitials } from '../../src/utils/helpers';
import type { User, UserRole } from '../../src/types';

export default function AdminUsersScreen() {
  const theme = useTheme();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getDocs(collection(db, COLLECTIONS.USERS))
      .then((snap) =>
        setUsers(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              ...data,
              uid: d.id,
              createdAt: data.createdAt?.toDate() ?? new Date(),
              updatedAt: data.updatedAt?.toDate() ?? new Date(),
            } as User;
          })
        )
      )
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function cycleRole(uid: string, currentRole: UserRole) {
    const next: Record<UserRole, UserRole> = {
      attendee: 'speaker',
      speaker: 'admin',
      admin: 'attendee',
    };
    const newRole = next[currentRole];
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), { role: newRole });
    setUsers((prev) =>
      prev.map((u) => (u.uid === uid ? { ...u, role: newRole } : u))
    );
  }

  const filtered = users.filter(
    (u) =>
      search === '' ||
      `${u.firstName} ${u.lastName} ${u.email} ${u.company}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color={theme.colors.primary} /></View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}>
        <Searchbar
          placeholder="Pretraži korisnike..."
          value={search}
          onChangeText={setSearch}
          style={{ elevation: 0, backgroundColor: theme.colors.surfaceVariant }}
        />
        <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4, paddingLeft: 4 }}>
          Ukupno: {users.length}
        </Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.uid}
        renderItem={({ item }) => (
          <Card mode="outlined" style={styles.card}>
            <Card.Content style={styles.cardRow}>
              {item.profileImageUrl ? (
                <Avatar.Image size={40} source={{ uri: item.profileImageUrl }} />
              ) : (
                <Avatar.Text
                  size={40}
                  label={getInitials(item.firstName, item.lastName)}
                  style={{ backgroundColor: theme.colors.primaryContainer }}
                  labelStyle={{ color: theme.colors.primary }}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                  {getFlagEmoji(item.countryCode)} {item.firstName} {item.lastName}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {item.email}
                </Text>
              </View>
              <Chip
                compact
                onPress={() => cycleRole(item.uid, item.role)}
                style={{
                  backgroundColor:
                    item.role === 'admin'
                      ? '#FFF3E0'
                      : item.role === 'speaker'
                      ? '#E8EAF6'
                      : theme.colors.surfaceVariant,
                }}
              >
                {item.role === 'admin' ? 'Admin' : item.role === 'speaker' ? 'Predavač' : 'Učesnik'}
              </Chip>
            </Card.Content>
          </Card>
        )}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchBar: { padding: 12, borderBottomWidth: 1 },
  list: { padding: 16 },
  card: { marginBottom: 8 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
