import React, { useEffect, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Searchbar, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { ExpertCard } from '../../src/components/ExpertCard';
import { fetchExperts } from '../../src/services/expertService';
import { getFlagEmoji, groupBy } from '../../src/utils/helpers';
import type { Expert } from '../../src/types';

interface Section {
  title: string;
  countryCode: string;
  data: Expert[];
}

export default function ExpertsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchExperts()
      .then(setExperts)
      .finally(() => setLoading(false));
  }, []);

  const filteredExperts = experts.filter(
    (expert) =>
      search === '' ||
      `${expert.firstName} ${expert.lastName} ${expert.expertise} ${expert.company}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const groupedExperts = groupBy(filteredExperts, 'countryName');
  const sections: Section[] = Object.entries(groupedExperts)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([countryName, items]) => ({
      title: countryName,
      countryCode: items[0].countryCode,
      data: items,
    }));

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}>
        <Searchbar
          placeholder="Search experts..."
          value={search}
          onChangeText={setSearch}
          style={{ elevation: 0, backgroundColor: theme.colors.surfaceVariant }}
        />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ExpertCard expert={item} onPress={() => router.push(`/expert/${item.id}`)} />
        )}
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: theme.colors.background }]}>
            <Text variant="titleSmall" style={{ color: theme.colors.primary, fontWeight: '700' }}>
              {getFlagEmoji(section.countryCode)} {section.title}
            </Text>
          </View>
        )}
        stickySectionHeadersEnabled
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchBar: { padding: 12, borderBottomWidth: 1 },
  sectionHeader: { paddingHorizontal: 16, paddingVertical: 8 },
  list: { paddingBottom: 24 },
});
