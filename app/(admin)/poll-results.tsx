import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, ProgressBar, Text, useTheme } from 'react-native-paper';
import { fetchLectures } from '../../src/services/lectureService';
import { formatTimeRange, getVotePercentage } from '../../src/utils/helpers';
import type { Lecture } from '../../src/types';

export default function AdminPollResultsScreen() {
  const theme = useTheme();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLectures()
      .then((items) =>
        setLectures(
          items
            .filter((lecture) => lecture.topics.length > 0)
            .sort((left, right) => right.totalVotes - left.totalVotes)
        )
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.list}
      data={lectures}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Card mode="outlined" style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.title}>{item.title}</Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {item.day} · {formatTimeRange(item.startTime, item.endTime)} · {item.location}
            </Text>
            <Text variant="labelSmall" style={{ color: theme.colors.primary, marginTop: 6 }}>
              Ukupno glasova: {item.totalVotes}
            </Text>

            <View style={styles.topicList}>
              {item.topics.map((topic) => {
                const percentage = getVotePercentage(topic.voteCount, item.totalVotes);

                return (
                  <View key={topic.id} style={styles.topicItem}>
                    <View style={styles.topicHeader}>
                      <Text variant="bodyMedium">{topic.title}</Text>
                      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                        {topic.voteCount} · {percentage}%
                      </Text>
                    </View>
                    <ProgressBar progress={percentage / 100} color={theme.colors.primary} style={styles.progressBar} />
                  </View>
                );
              })}
            </View>
          </Card.Content>
        </Card>
      )}
      ListEmptyComponent={
        <View style={styles.centered}>
          <Text>Nema otvorenih tema za glasanje.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, paddingBottom: 32 },
  card: { marginBottom: 12 },
  title: { fontWeight: '700' },
  topicList: { marginTop: 16, gap: 12 },
  topicItem: { gap: 6 },
  topicHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  progressBar: { height: 8, borderRadius: 4 },
});
