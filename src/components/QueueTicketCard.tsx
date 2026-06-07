import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QueueStatus, QueueTicket } from '../types/domain';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface, priorityColors } from '../theme';

interface QueueTicketCardProps {
  ticket: QueueTicket;
  onPress?: () => void;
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

export function QueueTicketCard({ ticket, onPress, compact }: QueueTicketCardProps) {
  const pc = priorityColors[ticket.priority];

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.nameBlock}>
            <Text style={styles.patientName} numberOfLines={1}>
              {ticket.patientName}
            </Text>
            <Text style={styles.tokenText}>Token #{ticket.tokenNumber}</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: pc.bg, borderColor: pc.text }]}>
            <Text style={[styles.priorityText, { color: pc.text }]}>{pc.label}</Text>
          </View>
        </View>

        {!compact ? (
          <Text style={styles.symptoms} numberOfLines={2}>
            {ticket.symptoms}
          </Text>
        ) : null}

        <View style={styles.bottomRow}>
          <Text style={styles.statusText}>{statusLabels[ticket.status]}</Text>
          {(ticket.status === 'waiting' || ticket.status === 'triaged') && (
            <Text style={styles.metaText}>{ticket.estimatedWaitMinutes} min</Text>
          )}
          {ticket.queuePosition > 0 && (
            <Text style={styles.metaText}>#{ticket.queuePosition}</Text>
          )}
          {ticket.triageScore !== undefined && (
            <Text style={[styles.metaText, styles.scoreText]}>{ticket.triageScore}</Text>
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
    marginBottom: spacing.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
    backgroundColor: glassSurface.tintHover,
  },
  content: {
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
    fontWeight: '600',
  },
  tokenText: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: 6,
    fontWeight: '500',
  },
  priorityBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    ...glassElevation.sm,
  },
  priorityText: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.3,
  },
  symptoms: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    lineHeight: 20,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    gap: spacing.lg,
  },
  statusText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  metaText: {
    ...typography.caption,
    color: colors.textTertiary,
    fontWeight: '500',
    fontSize: 12,
  },
  scoreText: {
    color: colors.primary,
    fontWeight: '700',
  },
});
