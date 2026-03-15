import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Button, Card, Text, useTheme } from 'react-native-paper';
import { Redirect, useRouter } from 'expo-router';
import { DEMO_USERS } from '../../src/data/demoData';
import { useLectures } from '../../src/hooks/useLectures';
import { useAuthStore } from '../../src/stores/authStore';
import { AgendaCard } from '../../src/components/AgendaCard';
import { formatDate, getFlagEmoji, getInitials } from '../../src/utils/helpers';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { lecturesByDay } = useLectures();
  const nextLecture = lecturesByDay.find((lecture) => lecture.startTime > new Date());
  const suggestedUsers = DEMO_USERS.filter((demoUser) => demoUser.uid !== user?.uid).slice(0, 3);

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.banner, { backgroundColor: theme.colors.primary }]}>
        <View style={styles.bannerContent}>
          {user?.profileImageUrl ? (
            <Avatar.Image size={56} source={{ uri: user.profileImageUrl }} />
          ) : (
            <Avatar.Text
              size={56}
              label={getInitials(user?.firstName ?? 'G', user?.lastName ?? 'U')}
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
              labelStyle={{ color: '#fff' }}
            />
          )}
          <View style={{ flex: 1 }}>
            <Text variant="titleLarge" style={styles.bannerText}>
              Welcome back, {user?.firstName ?? 'guest'}!
            </Text>
            <Text variant="bodyMedium" style={[styles.bannerText, { opacity: 0.88 }]}>
              {getFlagEmoji(user?.countryCode ?? '')} {user?.countryName ?? 'CommunityDay'} · {user?.company ?? 'Fiscalization Summit'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {nextLecture && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Next session
            </Text>
            <AgendaCard lecture={nextLecture} onPress={() => router.push(`/lecture/${nextLecture.id}`)} />
          </View>
        )}

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Today, {formatDate(new Date())}
          </Text>
          <Card mode="outlined" style={styles.statsCard}>
            <Card.Content style={styles.statsRow}>
              <View style={styles.stat}>
                <Text variant="headlineMedium" style={styles.statValue}>
                  {lecturesByDay.length}
                </Text>
                <Text variant="bodySmall" style={styles.statLabel}>
                  sessions
                </Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: theme.colors.outline }]} />
              <View style={styles.stat}>
                <Text variant="headlineMedium" style={styles.statValue}>
                  {user?.interests.length ?? 0}
                </Text>
                <Text variant="bodySmall" style={styles.statLabel}>
                  interests
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        {lecturesByDay.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Sessions today
            </Text>
            {lecturesByDay.slice(0, 3).map((lecture) => (
              <AgendaCard
                key={lecture.id}
                lecture={lecture}
                onPress={() => router.push(`/lecture/${lecture.id}`)}
              />
            ))}
          </View>
        )}

        {suggestedUsers.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              People to connect with
            </Text>
            {suggestedUsers.map((suggestedUser) => (
              <Card key={suggestedUser.uid} mode="outlined" style={styles.suggestionCard}>
                <Card.Content style={styles.suggestionRow}>
                  <Avatar.Text
                    size={48}
                    label={getInitials(suggestedUser.firstName, suggestedUser.lastName)}
                    style={{ backgroundColor: theme.colors.primaryContainer }}
                    labelStyle={{ color: theme.colors.primary }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text variant="titleSmall">
                      {getFlagEmoji(suggestedUser.countryCode)} {suggestedUser.firstName} {suggestedUser.lastName}
                    </Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {suggestedUser.position} · {suggestedUser.company}
                    </Text>
                  </View>
                  <Button mode="outlined" onPress={() => router.push(`/user/${suggestedUser.uid}`)}>
                    View
                  </Button>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: {
    padding: 24,
    paddingTop: 60,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  bannerText: {
    color: '#fff',
  },
  content: {
    padding: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    paddingHorizontal: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  statsCard: {
    marginHorizontal: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    color: '#1976D2',
    fontWeight: '700',
  },
  statLabel: {
    color: '#58606E',
  },
  statDivider: {
    width: 1,
    height: '100%',
  },
  suggestionCard: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
