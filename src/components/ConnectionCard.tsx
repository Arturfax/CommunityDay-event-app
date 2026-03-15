import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar, Button, Card, Text, useTheme } from 'react-native-paper';
import { getFlagEmoji, getInitials } from '../utils/helpers';
import type { ConnectionWithUser } from '../types';

interface Props {
  connection: ConnectionWithUser;
  currentUserId: string;
  onAccept?: () => void;
  onDecline?: () => void;
  onPress?: () => void;
}

export function ConnectionCard({
  connection,
  currentUserId,
  onAccept,
  onDecline,
  onPress,
}: Props) {
  const theme = useTheme();
  const { user, status } = connection;
  const isPendingReceived = status === 'pending' && connection.toUserId === currentUserId;

  return (
    <Card style={styles.card} mode="outlined" onPress={onPress}>
      <Card.Content style={styles.content}>
        {user.profileImageUrl ? (
          <Avatar.Image size={48} source={{ uri: user.profileImageUrl }} />
        ) : (
          <Avatar.Text
            size={48}
            label={getInitials(user.firstName, user.lastName)}
            style={{ backgroundColor: theme.colors.primaryContainer }}
            labelStyle={{ color: theme.colors.primary }}
          />
        )}

        <View style={styles.info}>
          <Text variant="titleSmall">
            {getFlagEmoji(user.countryCode)} {user.firstName} {user.lastName}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {user.company}
          </Text>
          {user.position ? (
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {user.position}
            </Text>
          ) : null}
        </View>

        {isPendingReceived && onAccept && onDecline && (
          <View style={styles.actions}>
            <Button mode="contained" compact onPress={onAccept} style={styles.actionButton}>
              Accept
            </Button>
            <Button mode="outlined" compact onPress={onDecline} style={styles.actionButton}>
              Decline
            </Button>
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginVertical: 4 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1, gap: 2 },
  actions: { gap: 4 },
  actionButton: { minWidth: 80 },
});
