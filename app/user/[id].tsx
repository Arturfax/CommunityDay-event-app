import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Avatar,
  Button,
  Card,
  Chip,
  Text,
  useTheme,
} from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { DEMO_USERS } from '../../src/data/demoData';
import { getConnectionBetween, sendConnectionRequest } from '../../src/services/connectionService';
import { db } from '../../src/services/firebase';
import { useAuthStore } from '../../src/stores/authStore';
import { COLLECTIONS } from '../../src/utils/constants';
import { getFlagEmoji, getInitials } from '../../src/utils/helpers';
import type { Connection, User } from '../../src/types';

export default function UserProfileScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const currentUser = useAuthStore((state) => state.user);

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [connection, setConnection] = useState<Connection | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (!id || !currentUser?.uid) {
      return;
    }

    Promise.all([getDoc(doc(db, COLLECTIONS.USERS, id)), getConnectionBetween(currentUser.uid, id)])
      .then(([snapshot, currentConnection]) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setProfileUser({
            ...data,
            uid: snapshot.id,
            createdAt: data.createdAt?.toDate() ?? new Date(),
            updatedAt: data.updatedAt?.toDate() ?? new Date(),
          } as User);
        } else {
          setProfileUser(DEMO_USERS.find((user) => user.uid === id) ?? null);
        }

        setConnection(currentConnection);
      })
      .catch(() => {
        setProfileUser(DEMO_USERS.find((user) => user.uid === id) ?? null);
      })
      .finally(() => setLoading(false));
  }, [currentUser?.uid, id]);

  async function handleConnect(): Promise<void> {
    if (!currentUser?.uid || !id) {
      return;
    }

    setConnecting(true);
    try {
      await sendConnectionRequest(currentUser.uid, id);
      const currentConnection = await getConnectionBetween(currentUser.uid, id);
      setConnection(currentConnection);
    } finally {
      setConnecting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!profileUser) {
    return (
      <View style={styles.centered}>
        <Text>User not found.</Text>
      </View>
    );
  }

  const currentProfile = profileUser;

  const isOwnProfile = currentProfile.uid === currentUser?.uid;
  const isAccepted = connection?.status === 'accepted';
  const isPending = connection?.status === 'pending';

  function renderConnectButton() {
    if (isOwnProfile || !currentProfile.acceptingConnections) {
      return null;
    }

    if (isAccepted) {
      return <Chip icon="check" style={{ backgroundColor: '#E8F5E9' }}>Connected</Chip>;
    }

    if (isPending) {
      return <Chip icon="clock-outline">Request sent</Chip>;
    }

    return (
      <Button
        mode="contained"
        icon="account-plus"
        onPress={handleConnect}
        loading={connecting}
        disabled={connecting}
      >
        Connect
      </Button>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.header, { backgroundColor: theme.colors.primaryContainer }]}>
        {currentProfile.profileImageUrl ? (
          <Avatar.Image size={80} source={{ uri: currentProfile.profileImageUrl }} />
        ) : (
          <Avatar.Text
            size={80}
            label={getInitials(currentProfile.firstName, currentProfile.lastName)}
            style={{ backgroundColor: theme.colors.primary }}
            labelStyle={{ color: '#fff' }}
          />
        )}
        <Text variant="headlineSmall" style={styles.headerTitle}>
          {getFlagEmoji(currentProfile.countryCode)} {currentProfile.firstName} {currentProfile.lastName}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {currentProfile.position} · {currentProfile.company}
        </Text>

        <View style={styles.actions}>
          {renderConnectButton()}
          {isAccepted && currentProfile.linkedinUrl ? (
            <Button mode="outlined" icon="linkedin" onPress={() => Linking.openURL(currentProfile.linkedinUrl)}>
              LinkedIn
            </Button>
          ) : null}
        </View>
      </View>

      <View style={styles.content}>
        {currentProfile.interests.length > 0 && (
          <Card mode="outlined" style={styles.card}>
            <Card.Content>
              <Text variant="titleSmall" style={styles.cardTitle}>
                Interests
              </Text>
              <View style={styles.chips}>
                {currentProfile.interests.map((interest) => (
                  <Chip key={interest} compact>
                    {interest}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>
        )}

        <Card mode="outlined" style={styles.card}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.cardTitle}>
              Profile summary
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {profileUser.firstName} works on fiscalization-related initiatives and is open to discussing compliance, integration, and retail platform strategy.
            </Text>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', padding: 24, paddingTop: 16, gap: 8 },
  headerTitle: { fontWeight: '700', marginTop: 12 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  content: { padding: 16, gap: 12 },
  card: { marginBottom: 8 },
  cardTitle: { fontWeight: '600', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
