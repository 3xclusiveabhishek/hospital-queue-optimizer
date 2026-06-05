import React, { useEffect } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, typography, spacing, radii, elevation, priorityColors } from '../theme';
import { QueueTicketCard } from '../components/QueueTicketCard';
import { useQueueStore } from '../store/queueStore';
import { QueuePriority, QueueStatus } from '../types/domain';

const priorities: { label: string; value: QueuePriority | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Critical', value: 'critical' },
  { label: 'High', value: 'high' },
  { label: 'Medium', value: 'medium' },
  { label: 'Low', value: 'low' },
];

const statuses: { label: string; value: QueueStatus | 'all' }[] = [
  { label: 'All status', value: 'all' },
  { label: 'Waiting', value: 'waiting' },
  { label: 'Triaged', value: 'triaged' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Treatment', value: 'in_treatment' },
];

export function QueueScreen() {
  const {
    filteredTickets,
    tickets,
    searchQuery,
    priorityFilter,
    statusFilter,
    sortField,
    loadQueue,
    setSearchQuery,
    setPriorityFilter,
    setStatusFilter,
    setSortField,
    isRefreshing,
    refresh,
  } = useQueueStore();

  useEffect(() => {
    loadQueue();
  }, []);

  const nextTicket = filteredTickets.find((t) => t.queuePosition === 1) ?? filteredTickets[0];
  const waitingCount = filteredTickets.filter((t) => t.status === 'waiting' || t.status === 'triaged').length;
  const priorityCounts = priorities
    .filter((p) => p.value !== 'all')
    .map((p) => ({
      priority: p.value as QueuePriority,
      count: tickets.filter((t) => t.priority === p.value).length,
    }));

  return (
    <View style={styles.screen}>
      <FlatList
        data={filteredTickets}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        onRefresh={refresh}
        refreshing={isRefreshing}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Smart Priority Queue</Text>
            <Text style={styles.subtitle}>Patients are ordered by severity, wait time, and care status.</Text>

            {nextTicket ? (
              <View style={styles.nextCard}>
                <View style={styles.nextHeader}>
                  <Text style={styles.nextLabel}>Next patient</Text>
                  <View style={[styles.priorityBadge, { backgroundColor: priorityColors[nextTicket.priority].bg }]}>
                    <Text style={[styles.priorityText, { color: priorityColors[nextTicket.priority].text }]}>
                      {priorityColors[nextTicket.priority].label}
                    </Text>
                  </View>
                </View>
                <Text style={styles.nextName}>{nextTicket.patientName}</Text>
                <Text style={styles.nextBody}>{nextTicket.symptoms}</Text>
                <View style={styles.nextMetaRow}>
                  <Text style={styles.nextMeta}>Token #{nextTicket.tokenNumber}</Text>
                  <Text style={styles.nextMeta}>{nextTicket.estimatedWaitMinutes} min ETA</Text>
                  <Text style={styles.nextMeta}>Score {nextTicket.triageScore ?? '-'}</Text>
                </View>
              </View>
            ) : null}

            <View style={styles.laneRow}>
              {priorityCounts.map((item) => {
                const pc = priorityColors[item.priority];
                return (
                  <View key={item.priority} style={[styles.laneCard, { borderColor: pc.text }]}>
                    <Text style={[styles.laneCount, { color: pc.text }]}>{item.count}</Text>
                    <Text style={styles.laneLabel}>{pc.label}</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.searchContainer}>
              <Text style={styles.searchPrefix}>Search</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Name, token, symptom"
                placeholderTextColor={colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 ? (
                <Pressable onPress={() => setSearchQuery('')}>
                  <Text style={styles.clearText}>Clear</Text>
                </Pressable>
              ) : null}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {priorities.map((item) => (
                <FilterChip
                  key={item.value}
                  label={item.label}
                  active={priorityFilter === item.value}
                  onPress={() => setPriorityFilter(item.value)}
                />
              ))}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {statuses.map((item) => (
                <FilterChip
                  key={item.value}
                  label={item.label}
                  active={statusFilter === item.value}
                  onPress={() => setStatusFilter(item.value)}
                />
              ))}
            </ScrollView>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryText}>{filteredTickets.length} visible patients</Text>
              <Text style={styles.summaryWaiting}>{waitingCount} waiting</Text>
            </View>

            <View style={styles.sortRow}>
              {[
                { label: 'Priority', value: 'priority' as const },
                { label: 'Wait risk', value: 'waitTime' as const },
                { label: 'Token', value: 'tokenNumber' as const },
                { label: 'Arrival', value: 'checkedInAt' as const },
              ].map((item) => (
                <Pressable
                  key={item.value}
                  style={[styles.sortChip, sortField === item.value && styles.sortChipActive]}
                  onPress={() => setSortField(item.value)}
                >
                  <Text style={[styles.sortText, sortField === item.value && styles.sortTextActive]}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => <QueueTicketCard ticket={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No patients found</Text>
            <Text style={styles.emptyDesc}>
              {searchQuery ? 'Try a different search term or clear filters.' : 'The queue is currently empty.'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.filterChip, active && styles.filterChipActive]} onPress={onPress}>
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing['5xl'],
  },
  title: {
    ...typography.displayLarge,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  nextCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
    ...elevation.sm,
  },
  nextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  nextLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  nextName: {
    ...typography.headingLarge,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  nextBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  nextMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  nextMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  priorityBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  priorityText: {
    ...typography.caption,
    fontWeight: '800',
  },
  laneRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  laneCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    alignItems: 'center',
    ...elevation.sm,
  },
  laneCount: {
    ...typography.headingLarge,
  },
  laneLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    marginBottom: spacing.md,
  },
  searchPrefix: {
    ...typography.caption,
    color: colors.textSecondary,
    marginRight: spacing.sm,
    fontWeight: '800',
  },
  searchInput: {
    flex: 1,
    ...typography.bodyMedium,
    color: colors.textPrimary,
    minHeight: 48,
  },
  clearText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
  },
  filterRow: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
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
    fontWeight: '800',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  summaryText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  summaryWaiting: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '800',
  },
  sortRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sortChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  sortChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  sortText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sortTextActive: {
    color: colors.primary,
    fontWeight: '800',
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing['4xl'],
  },
  emptyTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
  },
  emptyDesc: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
