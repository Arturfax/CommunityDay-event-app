import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Avatar, Card, Chip, Divider, Text, useTheme } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { fetchExpert } from '../../src/services/expertService';
import { getFlagEmoji, getInitials, isExpertAvailableNow } from '../../src/utils/helpers';
import type { Expert } from '../../src/types';

export default function ExpertDetailScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [expert, setExpert] = useState<Expert | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      return;
    }

    fetchExpert(id)
      .then(setExpert)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!expert) {
    return (
      <View style={styles.centered}>
        <Text>Expert not found.</Text>
      </View>
    );
  }

  const isAvailable = isExpertAvailableNow(expert.availability);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.header, { backgroundColor: theme.colors.primaryContainer }]}>
        {expert.profileImageUrl ? (
          <Avatar.Image size={80} source={{ uri: expert.profileImageUrl }} />
        ) : (
          <Avatar.Text
            size={80}
            label={getInitials(expert.firstName, expert.lastName)}
            style={{ backgroundColor: theme.colors.primary }}
            labelStyle={{ color: '#fff' }}
          />
        )}
        <Text variant="headlineSmall" style={styles.title}>
          {getFlagEmoji(expert.countryCode)} {expert.firstName} {expert.lastName}
        </Text>
        <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
          {expert.expertise}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {expert.company}
        </Text>
        <Chip
          compact
          icon={isAvailable ? 'check-circle' : 'clock-outline'}
          style={{ marginTop: 8, backgroundColor: isAvailable ? '#E8F5E9' : theme.colors.surfaceVariant }}
          textStyle={{ color: isAvailable ? '#2E7D32' : theme.colors.onSurfaceVariant }}
        >
          {isAvailable ? 'Available now' : 'Currently offline'}
        </Chip>
      </View>

      <View style={styles.content}>
        {expert.bio ? (
          <>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              About the expert
            </Text>
            <Text variant="bodyMedium" style={{ lineHeight: 22 }}>
              {expert.bio}
            </Text>
            <Divider style={styles.divider} />
          </>
        ) : null}

        {expert.availability.length > 0 && (
          <>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Availability
            </Text>
            {expert.availability.map((slot, index) => (
              <Card key={`${slot.date}-${slot.startTime}-${index}`} mode="outlined" style={styles.slotCard}>
                <Card.Content style={styles.slotRow}>
                  <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                    {slot.date}
                  </Text>
                  <Text variant="bodyMedium" style={{ color: theme.colors.primary }}>
                    {slot.startTime} - {slot.endTime}
                  </Text>
                  {slot.location ? (
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {slot.location}
                    </Text>
                  ) : null}
                </Card.Content>
              </Card>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', padding: 24, paddingTop: 16, gap: 4 },
  title: { fontWeight: '700', marginTop: 12 },
  content: { padding: 16 },
  sectionTitle: { fontWeight: '600', marginBottom: 12 },
  divider: { marginVertical: 16 },
  slotCard: { marginBottom: 8 },
  slotRow: { flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
});
