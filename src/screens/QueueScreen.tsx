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
import { QueueTicketCard } from '../components/QueueTicketCard';
import { FilterChip, ScreenHero } from '../components/ui';
import { useQueueStore } from '../store/queueStore';
import { QueuePriority, QueueStatus } from '../types/domain';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface, priorityColors } from '../theme';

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
  const insets = useSafeAreaInsets();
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
        contentContainerStyle={[styles.listContent, { paddingTop: insets.top + spacing.lg }]}
        ListHeaderComponent={
          <View>
            <ScreenHero
              eyebrow="Live queue"
              title="Priority Queue"
              subtitle="Patients ordered by clinical severity, wait time, and care status."
            />

            {nextTicket ? (
              <View style={[styles.nextCard, { borderColor: priorityColors[nextTicket.priority].text }]}>
                <View style={styles.nextHeader}>
                  <Text style={styles.nextLabel}>Next patient</Text>
                  <View style={[styles.priorityBadge, { backgroundColor: priorityColors[nextTicket.priority].bg, borderColor: priorityColors[nextTicket.priority].text }]}>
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
                  <View key={item.priority} style={[styles.laneCard, { borderTopColor: pc.text, backgroundColor: glassSurface.tint, borderLeftColor: glassBorder.color, borderRightColor: glassBorder.color, borderBottomColor: glassBorder.color }]}>
                    <Text style={[styles.laneCount, { color: pc.text }]}>{item.count}</Text>
                    <Text style={styles.laneLabel}>{pc.label}</Text>
                  </View>
                );
              })}
            </View>

            <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: glassBorder.color }]}>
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['5xl'],
  },
  nextCard: {
    backgroundColor: glassSurface.tintStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    ...glassElevation.md,
  },
  nextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  nextLabel: {
    ...typography.eyebrow,
    color: 'rgba(255,255,255,0.65)',
  },
  nextName: {
    ...typography.headingLarge,
    color: colors.textOnDark,
    marginTop: spacing.sm,
  },
  nextBody: {
    ...typography.bodyMedium,
    color: 'rgba(255,255,255,0.72)',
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
    color: 'rgba(255,255,255,0.85)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    fontWeight: '500',
  },
  priorityBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    borderWidth: 1,
    ...glassElevation.sm,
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
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: glassBorder.base,
    borderTopWidth: 3,
    ...glassElevation.sm,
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
    borderRadius: radii.full,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.width,
    ...glassElevation.sm,
  },
  searchPrefix: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
    marginRight: spacing.sm,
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
    borderRadius: radii.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: glassSurface.tint,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
  },
  sortChipActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  sortText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  sortTextActive: {
    color: colors.textOnPrimary,
    fontWeight: '600',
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
