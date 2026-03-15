import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, Divider, Text, useTheme } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { DEMO_USERS } from '../../src/data/demoData';
import { PollOption } from '../../src/components/PollOption';
import { getUserVoteForLecture, fetchLecture, voteForTopic } from '../../src/services/lectureService';
import { useAuthStore } from '../../src/stores/authStore';
import { formatTimeRange, getFlagEmoji } from '../../src/utils/helpers';
import type { Lecture } from '../../src/types';

export default function LectureDetailScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);

  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [loading, setLoading] = useState(true);
  const [userVotes, setUserVotes] = useState<string[]>([]);
  const [voting, setVoting] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    Promise.all([
      fetchLecture(id),
      user?.uid ? getUserVoteForLecture(user.uid, id) : Promise.resolve([]),
    ])
      .then(([currentLecture, votes]) => {
        setLecture(currentLecture);
        setUserVotes(votes);
      })
      .finally(() => setLoading(false));
  }, [id, user?.uid]);

  async function handleVote(topicId: string): Promise<void> {
    if (!user?.uid || !lecture || voting) {
      return;
    }

    setVoting(topicId);
    try {
      await voteForTopic(user.uid, lecture.id, topicId);
      const updatedLecture = await fetchLecture(lecture.id);
      const votes = await getUserVoteForLecture(user.uid, lecture.id);
      setLecture(updatedLecture);
      setUserVotes(votes);
    } finally {
      setVoting(null);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!lecture) {
    return (
      <View style={styles.centered}>
        <Text>Session not found.</Text>
      </View>
    );
  }

  const isSpeaker = user?.uid === lecture.speakerId;
  const speaker = DEMO_USERS.find((demoUser) => demoUser.uid === lecture.speakerId);
  const speakerLabel = speaker
    ? `${getFlagEmoji(speaker.countryCode)} ${lecture.speakerName}`
    : lecture.speakerName;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.header, { backgroundColor: theme.colors.primaryContainer }]}>
        <View style={styles.meta}>
          <Chip compact icon="clock-outline">
            {formatTimeRange(lecture.startTime, lecture.endTime)}
          </Chip>
          <Chip compact icon="map-marker">
            {lecture.location}
          </Chip>
        </View>
        <Text variant="headlineSmall" style={styles.title}>
          {lecture.title}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
          {speakerLabel}
        </Text>
      </View>

      <View style={styles.content}>
        {lecture.description ? (
          <>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              About this session
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurface, lineHeight: 22 }}>
              {lecture.description}
            </Text>
            <Divider style={styles.divider} />
          </>
        ) : null}

        {lecture.topics.length > 0 && (
          <>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {isSpeaker ? 'Poll results' : 'Vote for the topics you care about'}
            </Text>
            {!isSpeaker && (
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 12 }}>
                You can vote for multiple topics. Tap a topic to add or remove your vote.
              </Text>
            )}
            {lecture.topics.map((topic) => (
              <PollOption
                key={topic.id}
                topic={topic}
                totalVotes={lecture.totalVotes}
                selected={userVotes.includes(topic.id)}
                onPress={() => handleVote(topic.id)}
                disabled={isSpeaker || voting !== null}
              />
            ))}
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 8 }}>
              Total votes: {lecture.totalVotes}
            </Text>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 24, paddingTop: 16 },
  meta: { flexDirection: 'row', gap: 8 },
  title: { fontWeight: '700', marginTop: 12 },
  content: { padding: 16 },
  sectionTitle: { fontWeight: '600', marginBottom: 12 },
  divider: { marginVertical: 16 },
});
