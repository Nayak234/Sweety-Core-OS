import React, { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import AgentCard from '@/components/AgentCard';
import { AGENTS, AGENT_CATEGORIES } from '@/constants/agents';
import type { AgentCategory } from '@/constants/agents';

const FILTER_OPTIONS: { id: AgentCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'system', label: 'System' },
  { id: 'communication', label: 'Communication' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'automation', label: 'Automation' },
  { id: 'research', label: 'Research' },
];

export default function AgentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<AgentCategory | 'all'>('all');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const filtered =
    activeFilter === 'all'
      ? AGENTS
      : AGENTS.filter((a) => a.category === activeFilter);

  const activeCount = AGENTS.filter((a) => a.status === 'active').length;

  // Pair agents into rows of 2 for grid
  const rows: (typeof AGENTS)[] = [];
  for (let i = 0; i < filtered.length; i += 2) {
    rows.push(filtered.slice(i, i + 2));
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Agents</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {activeCount} active · {AGENTS.length} total
          </Text>
        </View>

        {/* Active indicator */}
        <View
          style={[
            styles.activeBadge,
            { backgroundColor: `${colors.success}20`, borderColor: `${colors.success}40` },
          ]}
        >
          <View style={[styles.activeDot, { backgroundColor: colors.success }]} />
          <Text style={[styles.activeBadgeText, { color: colors.success }]}>
            {activeCount} ACTIVE
          </Text>
        </View>
      </View>

      {/* Filter chips */}
      <FlatList
        horizontal
        data={FILTER_OPTIONS}
        keyExtractor={(f) => f.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        renderItem={({ item: filter }) => {
          const isActive = activeFilter === filter.id;
          return (
            <Pressable
              onPress={() => setActiveFilter(filter.id as AgentCategory | 'all')}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? `${colors.primary}20` : colors.card,
                  borderColor: isActive ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isActive ? colors.primary : colors.mutedForeground },
                ]}
              >
                {filter.label}
              </Text>
            </Pressable>
          );
        }}
      />

      {/* Agent grid */}
      <FlatList
        data={rows}
        keyExtractor={(_, i) => `row-${i}`}
        renderItem={({ item: row }) => (
          <View style={styles.row}>
            {row.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
            {/* Fill empty cell if odd count */}
            {row.length === 1 && <View style={{ flex: 1, margin: 5 }} />}
          </View>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          activeFilter !== 'all' ? (
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              {AGENT_CATEGORIES[activeFilter as AgentCategory]}
            </Text>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No agents in this category
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  activeDot: { width: 7, height: 7, borderRadius: 3.5 },
  activeBadgeText: { fontSize: 11, fontFamily: 'Inter_700Bold', letterSpacing: 0.8 },
  chips: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 10, paddingBottom: 16 },
  row: { flexDirection: 'row' },
  sectionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1,
    textTransform: 'uppercase',
    paddingHorizontal: 5,
    paddingVertical: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
});
