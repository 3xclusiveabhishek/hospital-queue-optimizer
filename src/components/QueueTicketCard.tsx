import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QueuePriority, QueueStatus, QueueTicket } from '../types/domain';
import { colors, typography, spacing, radii, elevation, priorityColors } from '../theme';

interface QueueTicketCardProps {
  ticket: QueueTicket;
  onPress?: () => void;
  showActions?: boolean;
  compact?: boolean;
}

const statusLabels: Record<QueueStatus, string> = {
  waiting: 'Waiting',
  in_triage: 'In Triage',
  triaged: 'Triaged',
  assigned: 'Assigned',
  in_treatment: 'In Treatment',
  discharged: 'Discharged',
  transferred: 'Transferred',
};

const statusColors: Record<QueueStatus, string> = {
  waiting: colors.textTertiary,
  in_triage: colors.warning,
  triaged: colors.info,
  assigned: colors.ai,
  in_treatment: colors.success,
  discharged: colors.textTertiary,
  transferred: colors.textSecondary,
};

export function QueueTicketCard({ ticket, onPress, compact }: QueueTicketCardProps) {
  const pc = priorityColors[ticket.priority];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
    >
      {/* Priority accent bar */}
      <View style={[styles.accentBar, { backgroundColor: pc.text }]} />

      <View style={styles.content}>
        {/* Top row: Name + Token */}
        <View style={styles.topRow}>
          <View style={styles.nameBlock}>
            <Text style={styles.patientName} numberOfLines={1}>
              {ticket.patientName}
            </Text>
            <Text style={styles.tokenText}>Token #{ticket.tokenNumber}</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: pc.bg }]}>
            <Text style={[styles.priorityText, { color: pc.text }]}>
              {pc.label}
            </Text>
          </View>
        </View>

        {/* Symptoms */}
        {!compact && (
          <Text style={styles.symptoms} numberOfLines={2}>
            {ticket.symptoms}
          </Text>
        )}

        {/* Bottom row: Status + Wait + Score */}
        <View style={styles.bottomRow}>
          <View style={styles.statusChip}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: statusColors[ticket.status] },
              ]}
            />
            <Text style={styles.statusText}>
              {statusLabels[ticket.status]}
            </Text>
          </View>

          {ticket.status === 'waiting' || ticket.status === 'triaged' ? (
            <View style={styles.waitChip}>
              <Text style={styles.waitIcon}>⏱</Text>
              <Text style={styles.waitText}>
                {ticket.estimatedWaitMinutes} min
              </Text>
            </View>
          ) : null}

          {ticket.queuePosition > 0 && (
            <Text style={styles.queuePos}>#{ticket.queuePosition} in queue</Text>
          )}

          {ticket.triageScore !== undefined && (
            <Text style={styles.triageScore}>
              Score: {ticket.triageScore}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    flexDirection: 'row',
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...elevation.sm,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  accentBar: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameBlock: {
    flex: 1,
    marginRight: spacing.md,
  },
  patientName: {
    ...typography.headingSmall,
    color: colors.textPrimary,
  },
  tokenText: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: 2,
  },
  priorityBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  priorityText: {
    ...typography.caption,
    fontWeight: '700',
  },
  symptoms: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    lineHeight: 18,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.xs,
  },
  statusText: {
    ...typography.tiny,
    color: colors.textSecondary,
  },
  waitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  waitIcon: {
    fontSize: 10,
    marginRight: 3,
  },
  waitText: {
    ...typography.tiny,
    color: colors.warning,
    fontWeight: '600',
  },
  queuePos: {
    ...typography.tiny,
    color: colors.textTertiary,
  },
  triageScore: {
    ...typography.tiny,
    color: colors.ai,
    fontWeight: '600',
  },
});
