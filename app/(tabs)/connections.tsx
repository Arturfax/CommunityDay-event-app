import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Badge, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { ConnectionCard } from '../../src/components/ConnectionCard';
import { useConnections } from '../../src/hooks/useConnections';
import { respondToConnection } from '../../src/services/connectionService';
import { useAuthStore } from '../../src/stores/authStore';

export default function ConnectionsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { accepted, pendingReceived, pendingSent, isLoading, reload } = useConnections();

  async function handleRespond(connectionId: string, status: 'accepted' | 'declined'): Promise<void> {
    await respondToConnection(connectionId, status);
    reload();
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {pendingReceived.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Pending requests
            </Text>
            <Badge>{pendingReceived.length}</Badge>
          </View>
          {pendingReceived.map((connection) => (
            <ConnectionCard
              key={connection.id}
              connection={connection}
              currentUserId={user?.uid ?? ''}
              onAccept={() => handleRespond(connection.id, 'accepted')}
              onDecline={() => handleRespond(connection.id, 'declined')}
              onPress={() => router.push(`/user/${connection.fromUserId}`)}
            />
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          My connections ({accepted.length})
        </Text>
        {accepted.length === 0 ? (
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, paddingHorizontal: 16 }}>
            You do not have any active connections yet. Open a profile and send a request.
          </Text>
        ) : (
          accepted.map((connection) => (
            <ConnectionCard
              key={connection.id}
              connection={connection}
              currentUserId={user?.uid ?? ''}
              onPress={() => router.push(`/user/${connection.user.uid}`)}
            />
          ))
        )}
      </View>

      {pendingSent.length > 0 && (
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Sent requests ({pendingSent.length})
          </Text>
          {pendingSent.map((connection) => (
            <ConnectionCard
              key={connection.id}
              connection={connection}
              currentUserId={user?.uid ?? ''}
              onPress={() => router.push(`/user/${connection.user.uid}`)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  section: { marginBottom: 24, marginTop: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginBottom: 8 },
  sectionTitle: { paddingHorizontal: 16, marginBottom: 8, fontWeight: '600' },
});
