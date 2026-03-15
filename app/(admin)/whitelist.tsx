import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Chip,
  ActivityIndicator,
  useTheme,
  HelperText,
} from 'react-native-paper';
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { useAuthStore } from '../../src/stores/authStore';
import { COLLECTIONS } from '../../src/utils/constants';
import { isValidEmail } from '../../src/utils/validators';
import type { WhitelistEntry } from '../../src/types';

export default function WhitelistScreen() {
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const [entries, setEntries] = useState<WhitelistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  async function loadEntries() {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.WHITELIST), orderBy('addedAt', 'desc'))
    );
    setEntries(
      snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          email: data.email,
          addedBy: data.addedBy,
          registered: data.registered ?? false,
          addedAt: data.addedAt?.toDate() ?? new Date(),
        };
      })
    );
  }

  useEffect(() => {
    loadEntries().finally(() => setLoading(false));
  }, []);

  async function handleAdd() {
    setError('');
    if (!isValidEmail(email)) {
      setError('Unesite ispravnu email adresu.');
      return;
    }
    if (entries.some((e) => e.email === email.toLowerCase().trim())) {
      setError('Ovaj email je već na listi.');
      return;
    }

    setAdding(true);
    try {
      await addDoc(collection(db, COLLECTIONS.WHITELIST), {
        email: email.toLowerCase().trim(),
        addedBy: user?.uid ?? '',
        addedAt: serverTimestamp(),
        registered: false,
      });
      setEmail('');
      await loadEntries();
    } catch (e) {
      setError('Greška pri dodavanju emaila.');
    } finally {
      setAdding(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.addForm, { backgroundColor: theme.colors.surface }]}>
        <TextInput
          label="Email adresa učesnika"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          mode="outlined"
          style={{ flex: 1 }}
        />
        <Button
          mode="contained"
          onPress={handleAdd}
          loading={adding}
          disabled={adding}
          style={styles.addBtn}
        >
          Dodaj
        </Button>
      </View>
      {error ? <HelperText type="error" style={{ paddingHorizontal: 16 }}>{error}</HelperText> : null}

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card mode="outlined" style={styles.card}>
              <Card.Content style={styles.cardRow}>
                <Text variant="bodyMedium" style={{ flex: 1 }}>{item.email}</Text>
                <Chip
                  compact
                  style={{ backgroundColor: item.registered ? '#E8F5E9' : theme.colors.surfaceVariant }}
                  textStyle={{ color: item.registered ? '#2E7D32' : theme.colors.onSurfaceVariant }}
                >
                  {item.registered ? 'Registrovan' : 'Čeka'}
                </Chip>
              </Card.Content>
            </Card>
          )}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text variant="labelMedium" style={styles.count}>
              Ukupno: {entries.length} · Registrovano: {entries.filter((e) => e.registered).length}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  addForm: { flexDirection: 'row', padding: 16, gap: 8, alignItems: 'flex-start', borderBottomWidth: 1 },
  addBtn: { marginTop: 6 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { marginBottom: 8 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  count: { marginBottom: 8, color: '#666' },
});
