import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, typography, spacing, radii } from '../theme';
import { QueueTicketCard } from '../components/QueueTicketCard';
import { useQueueStore } from '../store/queueStore';
import { QueuePriority } from '../types/domain';

const priorities: { label: string; value: QueuePriority | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: '🔴 Critical', value: 'critical' },
  { label: '🟠 High', value: 'high' },
  { label: '🔵 Medium', value: 'medium' },
  { label: '🟢 Low', value: 'low' },
];

export function QueueScreen() {
  const {
    filteredTickets,
    searchQuery,
    priorityFilter,
    loadQueue,
    setSearchQuery,
    setPriorityFilter,
    isRefreshing,
    refresh,
  } = useQueueStore();

  useEffect(() => {
    loadQueue();
  }, []);

  const waitingCount = filteredTickets.filter(
    (t) => t.status === 'waiting' || t.status === 'triaged'
  ).length;

  return (
    <View style={styles.screen}>
      {/* ── Search Bar ── */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search patient name or token..."
          placeholderTextColor={colors.textTertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <Text style={styles.clearIcon}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* ── Priority Filter Chips ── */}
      <FlatList
        horizontal
        data={priorities}
        keyExtractor={(item) => item.value}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => (
          <Pressable
            style={[
              styles.filterChip,
              priorityFilter === item.value && styles.filterChipActive,
            ]}
            onPress={() => setPriorityFilter(item.value)}
          >
            <Text
              style={[
                styles.filterChipText,
                priorityFilter === item.value && styles.filterChipTextActive,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        )}
      />

      {/* ── Queue Summary ── */}
      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>
          {filteredTickets.length} patient{filteredTickets.length !== 1 ? 's' : ''} in queue
        </Text>
        <Text style={styles.summaryWaiting}>
          {waitingCount} waiting
        </Text>
      </View>

      {/* ── Queue List ── */}
      <FlatList
        data={filteredTickets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={refresh}
        refreshing={isRefreshing}
        renderItem={({ item }) => <QueueTicketCard ticket={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>No patients found</Text>
            <Text style={styles.emptyDesc}>
              {searchQuery
                ? 'Try a different search term'
                : 'The queue is currently empty'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.bodyMedium,
    color: colors.textPrimary,
    height: '100%',
  },
  clearIcon: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
    padding: spacing.xs,
  },
  filterRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  filterChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  summaryText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  summaryWaiting: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['5xl'],
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing['6xl'],
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
  },
  emptyDesc: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
