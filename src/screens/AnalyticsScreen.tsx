import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';
import { mockMetrics, mockHourlyLoad, mockAuditLog } from '../data/mock';
import { AuditAction } from '../types/domain';

type TabKey = 'overview' | 'trends' | 'audit';

const auditIcons: Record<AuditAction, string> = {
  patient_registered: '📝',
  patient_checked_in: '✅',
  triage_completed: '🩺',
  priority_overridden: '⚡',
  doctor_assigned: '👨‍⚕️',
  bed_assigned: '🛏',
  equipment_assigned: '⚙️',
  patient_transferred: '🚑',
  patient_discharged: '🏠',
  resource_released: '🔓',
};

export function AnalyticsScreen() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Analytics & Audit</Text>
      <Text style={styles.subtitle}>
        Operational insights for hospital leadership
      </Text>

      {/* ── Tabs ── */}
      <View style={styles.tabRow}>
        {([
          { key: 'overview' as TabKey, label: 'Overview' },
          { key: 'trends' as TabKey, label: 'Trends' },
          { key: 'audit' as TabKey, label: 'Audit Log' },
        ]).map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'trends' && <TrendsTab />}
      {activeTab === 'audit' && <AuditTab />}

      <View style={{ height: spacing['5xl'] }} />
    </ScrollView>
  );
}

function OverviewTab() {
  return (
    <>
      {/* ── KPI Grid ── */}
      <View style={styles.kpiGrid}>
        <KPICard
          label="Patients Seen Today"
          value={mockMetrics.patientsSeenToday.toString()}
          icon="👥"
          trend="+12%"
          trendUp
        />
        <KPICard
          label="Avg Wait Time"
          value={`${mockMetrics.avgWaitMinutes} min`}
          icon="⏱"
          trend="-8%"
          trendUp={false}
        />
        <KPICard
          label="Occupancy Rate"
          value={`${mockMetrics.occupancyPercentage}%`}
          icon="🏥"
        />
        <KPICard
          label="Critical Active"
          value={mockMetrics.criticalCasesActive.toString()}
          icon="🚨"
          alert={mockMetrics.criticalCasesActive > 0}
        />
        <KPICard
          label="Triage ≤ 10 min"
          value={`${mockMetrics.triageWithin10MinutesPercentage}%`}
          icon="✅"
          trend="+3%"
          trendUp
        />
        <KPICard
          label="Bed Turnover"
          value={mockMetrics.bedTurnoverRate.toString()}
          icon="🔄"
        />
      </View>
    </>
  );
}

function TrendsTab() {
  const maxCount = Math.max(...mockHourlyLoad.map((h) => h.patientCount));

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Patient Load — Today</Text>
        <Text style={styles.cardSubtitle}>Hourly patient count with peak indicators</Text>

        {/* Simple bar chart */}
        <View style={styles.barChart}>
          {mockHourlyLoad.map((h) => {
            const height = maxCount > 0 ? (h.patientCount / maxCount) * 120 : 0;
            const isPeak = h.patientCount === maxCount;
            return (
              <View key={h.hour} style={styles.barColumn}>
                <Text style={styles.barValue}>{h.patientCount}</Text>
                <View
                  style={[
                    styles.bar,
                    {
                      height,
                      backgroundColor: isPeak ? colors.danger : colors.primary,
                    },
                  ]}
                />
                <Text style={styles.barLabel}>
                  {h.hour.split(':')[0]}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Wait Time by Hour</Text>
        {mockHourlyLoad.map((h) => (
          <View key={h.hour} style={styles.waitRow}>
            <Text style={styles.waitHour}>{h.hour}</Text>
            <View style={styles.waitTrack}>
              <View
                style={[
                  styles.waitFill,
                  {
                    width: `${Math.min((h.avgWaitMinutes / 40) * 100, 100)}%`,
                    backgroundColor:
                      h.avgWaitMinutes > 30
                        ? colors.danger
                        : h.avgWaitMinutes > 20
                        ? colors.warning
                        : colors.success,
                  },
                ]}
              />
            </View>
            <Text style={styles.waitValue}>{h.avgWaitMinutes}m</Text>
          </View>
        ))}
      </View>
    </>
  );
}

function AuditTab() {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Audit Trail</Text>
      <Text style={styles.cardSubtitle}>
        Every triage override, assignment, and status change is logged
      </Text>

      {mockAuditLog.map((entry, index) => (
        <View
          key={entry.id}
          style={[
            styles.auditRow,
            index < mockAuditLog.length - 1 && styles.auditRowBorder,
          ]}
        >
          <View style={styles.auditIconCircle}>
            <Text style={styles.auditIcon}>
              {auditIcons[entry.action] ?? '📋'}
            </Text>
          </View>
          <View style={styles.auditContent}>
            <Text style={styles.auditDetails}>{entry.details}</Text>
            <View style={styles.auditMeta}>
              <Text style={styles.auditRole}>
                {entry.performedByRole.toUpperCase()}
              </Text>
              <Text style={styles.auditTime}>
                {new Date(entry.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

function KPICard({
  label,
  value,
  icon,
  trend,
  trendUp,
  alert,
}: {
  label: string;
  value: string;
  icon: string;
  trend?: string;
  trendUp?: boolean;
  alert?: boolean;
}) {
  return (
    <View style={[styles.kpiCard, alert && styles.kpiCardAlert]}>
      <View style={styles.kpiHeader}>
        <Text style={styles.kpiIcon}>{icon}</Text>
        {trend && (
          <Text
            style={[
              styles.kpiTrend,
              { color: trendUp ? colors.success : colors.danger },
            ]}
          >
            {trend}
          </Text>
        )}
      </View>
      <Text style={[styles.kpiValue, alert && { color: colors.danger }]}>
        {value}
      </Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl },
  title: { ...typography.displayLarge, color: colors.textPrimary },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing['2xl'],
  },
  // Tabs
  tabRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tabActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  tabText: { ...typography.caption, color: colors.textSecondary },
  tabTextActive: { color: colors.primary, fontWeight: '700' },
  // KPI Grid
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  kpiCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    ...elevation.sm,
  },
  kpiCardAlert: { borderWidth: 1, borderColor: colors.dangerLight },
  kpiHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  kpiIcon: { fontSize: 20 },
  kpiTrend: { ...typography.caption, fontWeight: '700' },
  kpiValue: { ...typography.displayMedium, color: colors.textPrimary },
  kpiLabel: { ...typography.tiny, color: colors.textSecondary, marginTop: spacing.xs },
  // Card
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...elevation.sm,
  },
  cardTitle: { ...typography.headingMedium, color: colors.textPrimary, marginBottom: spacing.xs },
  cardSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  // Bar chart
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 160,
    gap: 2,
  },
  barColumn: { alignItems: 'center', flex: 1 },
  bar: { width: '80%', borderRadius: 3, minHeight: 4 },
  barValue: { ...typography.tiny, color: colors.textTertiary, marginBottom: 4 },
  barLabel: { ...typography.tiny, color: colors.textTertiary, marginTop: 6 },
  // Wait time rows
  waitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  waitHour: { ...typography.caption, color: colors.textSecondary, width: 42 },
  waitTrack: {
    flex: 1,
    height: 6,
    backgroundColor: colors.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
    marginHorizontal: spacing.sm,
  },
  waitFill: { height: '100%', borderRadius: 3 },
  waitValue: { ...typography.caption, color: colors.textSecondary, width: 30, textAlign: 'right' },
  // Audit
  auditRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
  },
  auditRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  auditIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  auditIcon: { fontSize: 16 },
  auditContent: { flex: 1 },
  auditDetails: { ...typography.bodySmall, color: colors.textPrimary, lineHeight: 18 },
  auditMeta: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  auditRole: {
    ...typography.tiny,
    color: colors.primary,
    fontWeight: '600',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radii.xs,
    overflow: 'hidden',
  },
  auditTime: { ...typography.tiny, color: colors.textTertiary },
});
