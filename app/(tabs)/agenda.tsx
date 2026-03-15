import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { AgendaCard } from '../../src/components/AgendaCard';
import { useLectures } from '../../src/hooks/useLectures';
import { EVENT_DAYS } from '../../src/utils/constants';

export default function AgendaScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { lecturesByDay, selectedDay, isLoading, setSelectedDay } = useLectures();
  const hasMultipleDays = EVENT_DAYS.length > 1;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {hasMultipleDays ? (
        <View
          style={[
            styles.dayPicker,
            { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.outline },
          ]}
        >
          <SegmentedButtons
            value={selectedDay}
            onValueChange={setSelectedDay}
            buttons={EVENT_DAYS.map((day) => ({ value: day.date, label: day.label }))}
            style={styles.segmented}
          />
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : lecturesByDay.length === 0 ? (
        <View style={styles.centered}>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            No sessions scheduled for this day.
          </Text>
        </View>
      ) : (
        <FlatList
          data={lecturesByDay}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AgendaCard lecture={item} onPress={() => router.push(`/lecture/${item.id}`)} />
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dayPicker: { padding: 12, borderBottomWidth: 1 },
  segmented: { marginHorizontal: 4 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingVertical: 8, paddingBottom: 24 },
});
