import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ProgressBar, Text, useTheme } from 'react-native-paper';
import { getVotePercentage } from '../utils/helpers';
import type { LectureTopic } from '../types';

interface Props {
  topic: LectureTopic;
  totalVotes: number;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

export function PollOption({ topic, totalVotes, selected, onPress, disabled }: Props) {
  const theme = useTheme();
  const percentage = getVotePercentage(topic.voteCount, totalVotes);

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={[
        styles.container,
        {
          borderColor: selected ? theme.colors.primary : theme.colors.outline,
          backgroundColor: selected ? theme.colors.primaryContainer : theme.colors.surface,
        },
      ]}
    >
      <View style={styles.row}>
        <Text
          variant="bodyMedium"
          style={{
            flex: 1,
            color: selected ? theme.colors.primary : theme.colors.onSurface,
            fontWeight: selected ? '700' : '400',
          }}
        >
          {topic.title}
        </Text>
        <Text variant="labelMedium" style={{ color: selected ? theme.colors.primary : theme.colors.onSurfaceVariant }}>
          {percentage}%
        </Text>
      </View>

      <ProgressBar progress={percentage / 100} color={selected ? theme.colors.primary : theme.colors.secondary} style={styles.progress} />

      <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {topic.voteCount} {topic.voteCount === 1 ? 'vote' : 'votes'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
    gap: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progress: { height: 6, borderRadius: 3 },
});
