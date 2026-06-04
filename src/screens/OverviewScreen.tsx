import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { QueueTicketCard } from '../components/QueueTicketCard';
import { useAuthStore } from '../store/authStore';
import { useQueueStore } from '../store/queueStore';
import { useResourceStore } from '../store/resourceStore';
import { mockMetrics } from '../data/mock';

export function OverviewScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { filteredTickets, loadQueue } = useQueueStore();
  const { snapshot, loadResources } = useResourceStore();

  useEffect(() => {
    loadQueue();
    loadResources();
  }, []);

  const criticalTickets = filteredTickets.filter((t) => t.priority === 'critical');
  const greeting = getGreeting();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Welcome Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting} 👋</Text>
          <Text style={styles.userName}>{user?.name ?? 'User'}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {user?.role?.toUpperCase() ?? 'STAFF'}
            </Text>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.6 }]}
          onPress={logout}
        >
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>
      </View>

      {/* ── KPI Cards Grid ── */}
      <Text style={styles.sectionTitle}>Live Dashboard</Text>
      <View style={styles.kpiGrid}>
        <View style={[styles.kpiCard, styles.kpiCardPrimary]}>
          <AnimatedCounter
            value={mockMetrics.activeQueue}
            style={styles.kpiValue}
            label="Active Queue"
            labelStyle={styles.kpiLabelLight}
          />
          <Text style={styles.kpiIcon}>📋</Text>
        </View>
        <View style={styles.kpiCard}>
          <AnimatedCounter
            value={mockMetrics.avgWaitMinutes}
            suffix=" min"
            label="Avg Wait"
          />
          <Text style={styles.kpiIcon}>⏱</Text>
        </View>
        <View style={styles.kpiCard}>
          <AnimatedCounter
            value={mockMetrics.occupancyPercentage}
            suffix="%"
            label="Occupancy"
          />
          <Text style={styles.kpiIcon}>🏥</Text>
        </View>
        <View style={styles.kpiCard}>
          <AnimatedCounter
            value={mockMetrics.patientsSeenToday}
            label="Seen Today"
          />
          <Text style={styles.kpiIcon}>✅</Text>
        </View>
      </View>

      {/* ── Resource Quick View ── */}
      <Text style={styles.sectionTitle}>Resource Status</Text>
      <View style={styles.resourceRow}>
        <ResourceMini
          icon="🩺"
          label="Doctors"
          available={snapshot.availableDoctors}
          total={snapshot.totalDoctors}
          color={colors.success}
        />
        <ResourceMini
          icon="🛏"
          label="Beds"
          available={snapshot.availableBeds}
          total={snapshot.totalBeds}
          color={colors.primary}
        />
        <ResourceMini
          icon="💨"
          label="Ventilators"
          available={snapshot.availableVentilators}
          total={snapshot.totalVentilators}
          color={colors.warning}
        />
      </View>

      {/* ── Critical Cases Alert ── */}
      {criticalTickets.length > 0 && (
        <>
          <View style={styles.alertHeader}>
            <Text style={styles.alertIcon}>🚨</Text>
            <Text style={styles.sectionTitle}>Critical Cases</Text>
            <View style={styles.alertCount}>
              <Text style={styles.alertCountText}>{criticalTickets.length}</Text>
            </View>
          </View>
          {criticalTickets.map((t) => (
            <QueueTicketCard key={t.id} ticket={t} compact />
          ))}
        </>
      )}

      {/* ── Triage Performance ── */}
      <Text style={styles.sectionTitle}>Performance</Text>
      <View style={styles.perfCard}>
        <View style={styles.perfRow}>
          <View style={styles.perfItem}>
            <Text style={styles.perfValue}>{mockMetrics.triageWithin10MinutesPercentage}%</Text>
            <Text style={styles.perfLabel}>Triage ≤ 10 min</Text>
          </View>
          <View style={styles.perfDivider} />
          <View style={styles.perfItem}>
            <Text style={styles.perfValue}>{mockMetrics.avgTriageTimeMinutes} min</Text>
            <Text style={styles.perfLabel}>Avg Triage Time</Text>
          </View>
          <View style={styles.perfDivider} />
          <View style={styles.perfItem}>
            <Text style={styles.perfValue}>{mockMetrics.bedTurnoverRate}</Text>
            <Text style={styles.perfLabel}>Bed Turnover</Text>
          </View>
        </View>
      </View>

      <View style={{ height: spacing['3xl'] }} />
    </ScrollView>
  );
}

function ResourceMini({
  icon,
  label,
  available,
  total,
  color,
}: {
  icon: string;
  label: string;
  available: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((available / total) * 100) : 0;
  return (
    <View style={styles.resourceCard}>
      <Text style={styles.resourceIcon}>{icon}</Text>
      <Text style={styles.resourceCount}>
        {available}/{total}
      </Text>
      <Text style={styles.resourceLabel}>{label}</Text>
      {/* Mini progress bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${pct}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing['2xl'],
  },
  greeting: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  userName: {
    ...typography.displayLarge,
    color: colors.textPrimary,
    marginTop: spacing.xxs,
  },
  roleBadge: {
    marginTop: spacing.sm,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  roleText: {
    ...typography.tiny,
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  logoutBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xs,
  },
  logoutText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sectionTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  // KPI Grid
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    ...elevation.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kpiCardPrimary: {
    backgroundColor: colors.primary,
  },
  kpiValue: {
    ...typography.metric,
    color: colors.textOnPrimary,
  },
  kpiLabelLight: {
    color: 'rgba(255,255,255,0.8)',
  },
  kpiIcon: {
    fontSize: 24,
    marginTop: 2,
  },
  // Resources
  resourceRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  resourceCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: 'center',
    ...elevation.sm,
  },
  resourceIcon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  resourceCount: {
    ...typography.headingMedium,
    color: colors.textPrimary,
  },
  resourceLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginTop: 2,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: colors.borderLight,
    borderRadius: 2,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  // Alert
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  alertIcon: {
    fontSize: 18,
  },
  alertCount: {
    backgroundColor: colors.danger,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCountText: {
    ...typography.tiny,
    color: colors.textOnDanger,
    fontWeight: '700',
  },
  // Performance
  perfCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    ...elevation.sm,
  },
  perfRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  perfItem: {
    alignItems: 'center',
    flex: 1,
  },
  perfValue: {
    ...typography.headingLarge,
    color: colors.primary,
  },
  perfLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  perfDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.borderLight,
  },
});
