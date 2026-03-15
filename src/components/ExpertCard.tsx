import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar, Card, Text, useTheme } from 'react-native-paper';
import { getFlagEmoji, getInitials, isExpertAvailableNow } from '../utils/helpers';
import type { Expert } from '../types';

interface Props {
  expert: Expert;
  onPress: () => void;
}

export function ExpertCard({ expert, onPress }: Props) {
  const theme = useTheme();
  const isAvailable = isExpertAvailableNow(expert.availability);

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.card} mode="outlined">
        <Card.Content style={styles.content}>
          <View style={styles.avatarContainer}>
            {expert.profileImageUrl ? (
              <Avatar.Image size={48} source={{ uri: expert.profileImageUrl }} />
            ) : (
              <Avatar.Text
                size={48}
                label={getInitials(expert.firstName, expert.lastName)}
                style={{ backgroundColor: theme.colors.primaryContainer }}
                labelStyle={{ color: theme.colors.primary }}
              />
            )}
            <View style={[styles.statusDot, { backgroundColor: isAvailable ? '#4CAF50' : '#9E9E9E' }]} />
          </View>

          <View style={styles.info}>
            <Text variant="titleSmall">
              {getFlagEmoji(expert.countryCode)} {expert.firstName} {expert.lastName}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.primary, fontWeight: '600' }}>
              {expert.expertise}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {expert.company}
            </Text>
          </View>

          <View style={[styles.badge, { backgroundColor: isAvailable ? '#E8F5E9' : theme.colors.surfaceVariant }]}>
            <Text variant="labelSmall" style={{ color: isAvailable ? '#2E7D32' : theme.colors.onSurfaceVariant }}>
              {isAvailable ? 'Available' : 'Offline'}
            </Text>
          </View>
        </Card.Content>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginVertical: 4 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarContainer: { position: 'relative' },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  info: { flex: 1, gap: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
});
