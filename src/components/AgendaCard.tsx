import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Card, Chip, Text, useTheme } from 'react-native-paper';
import { DEMO_USERS } from '../data/demoData';
import { formatTimeRange, getFlagEmoji } from '../utils/helpers';
import type { Lecture } from '../types';

interface Props {
  lecture: Lecture;
  onPress: () => void;
}

export function AgendaCard({ lecture, onPress }: Props) {
  const theme = useTheme();
  const speaker = DEMO_USERS.find((user) => user.uid === lecture.speakerId);
  const speakerLabel = speaker
    ? `${getFlagEmoji(speaker.countryCode)} ${lecture.speakerName}`
    : lecture.speakerName;

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <View style={styles.header}>
            <View style={[styles.timeBadge, { backgroundColor: theme.colors.primaryContainer }]}>
              <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: '700' }}>
                {formatTimeRange(lecture.startTime, lecture.endTime)}
              </Text>
            </View>
            <View style={[styles.locationBadge, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {lecture.location}
              </Text>
            </View>
          </View>

          <Text variant="titleMedium" style={styles.title} numberOfLines={2}>
            {lecture.title}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {speakerLabel}
          </Text>

          {lecture.topics.length > 0 && (
            <View style={styles.topics}>
              {lecture.topics.slice(0, 3).map((topic) => (
                <Chip key={topic.id} compact style={styles.chip} textStyle={styles.chipText}>
                  {topic.title}
                </Chip>
              ))}
              {lecture.topics.length > 3 && (
                <Chip compact style={styles.chip} textStyle={styles.chipText}>
                  +{lecture.topics.length - 3}
                </Chip>
              )}
            </View>
          )}

          {lecture.totalVotes > 0 && (
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
              {lecture.totalVotes} votes
            </Text>
          )}
        </Card.Content>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginVertical: 6 },
  header: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  timeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  locationBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  title: { marginBottom: 4 },
  topics: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  chip: { height: 24 },
  chipText: { fontSize: 10, lineHeight: 12 },
});
