import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';
import { mockAuditLog, mockHourlyLoad, mockMetrics } from '../data/mock';
import { AuditAction } from '../types/domain';

type TabKey = 'overview' | 'trends' | 'forecast' | 'audit';

const auditLabels: Record<AuditAction, string> = {
  patient_registered: 'Registration',
  patient_checked_in: 'Check-in',
  triage_completed: 'Triage',
  priority_overridden: 'Override',
  doctor_assigned: 'Doctor',
  bed_assigned: 'Bed',
  equipment_assigned: 'Equipment',
  patient_transferred: 'Transfer',
  patient_discharged: 'Discharge',
  resource_released: 'Release',
};

export function AnalyticsScreen() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>Admin analytics</Text>
      <Text style={styles.title}>Operations and Audit</Text>
      <Text style={styles.subtitle}>Monitor throughput, resource pressure, surge risk, and safety-critical actions.</Text>

      <View style={styles.tabRow}>
        {([
          { key: 'overview' as TabKey, label: 'Overview' },
          { key: 'trends' as TabKey, label: 'Trends' },
          { key: 'forecast' as TabKey, label: 'Forecast' },
          { key: 'audit' as TabKey, label: 'Audit' },
        ]).map((tab) => (
          <Pressable key={tab.key} style={[styles.tab, activeTab === tab.key && styles.tabActive]} onPress={() => setActiveTab(tab.key)}>
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </Pressable>
        ))}
      </View>

      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'trends' && <TrendsTab />}
      {activeTab === 'forecast' && <ForecastTab />}
      {activeTab === 'audit' && <AuditTab />}

      <View style={{ height: spacing['5xl'] }} />
    </ScrollView>
  );
}

function OverviewTab() {
  return (
    <>
      <View style={styles.kpiGrid}>
        <KPICard label="Patients seen" value={mockMetrics.patientsSeenToday.toString()} trend="+12%" tone="success" />
        <KPICard label="Avg wait" value={`${mockMetrics.avgWaitMinutes} min`} trend="-8%" tone="warning" />
        <KPICard label="Occupancy" value={`${mockMetrics.occupancyPercentage}%`} tone="primary" />
        <KPICard label="Critical active" value={mockMetrics.criticalCasesActive.toString()} tone="danger" />
        <KPICard label="Triage SLA" value={`${mockMetrics.triageWithin10MinutesPercentage}%`} trend="+3%" tone="success" />
        <KPICard label="Bed turnover" value={mockMetrics.bedTurnoverRate.toString()} tone="info" />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>System story coverage</Text>
        {['Registration', 'Priority queue', 'Nurse triage', 'Resource allocation', 'Analytics', 'Audit logging'].map((item) => (
          <View key={item} style={styles.checkRow}>
            <View style={styles.checkDot} />
            <Text style={styles.checkText}>{item}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

function TrendsTab() {
  const maxCount = Math.max(...mockHourlyLoad.map((h) => h.patientCount));
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Patient load today</Text>
        <Text style={styles.cardSubtitle}>Hourly arrivals with peak load highlighted.</Text>
        <View style={styles.barChart}>
          {mockHourlyLoad.map((h) => {
            const height = maxCount > 0 ? (h.patientCount / maxCount) * 130 : 0;
            const isPeak = h.patientCount === maxCount;
            return (
              <View key={h.hour} style={styles.barColumn}>
                <Text style={styles.barValue}>{h.patientCount}</Text>
                <View style={[styles.bar, { height, backgroundColor: isPeak ? colors.danger : colors.primary }]} />
                <Text style={styles.barLabel}>{h.hour.split(':')[0]}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Wait time by hour</Text>
        {mockHourlyLoad.map((h) => (
          <View key={h.hour} style={styles.waitRow}>
            <Text style={styles.waitHour}>{h.hour}</Text>
            <View style={styles.waitTrack}>
              <View
                style={[
                  styles.waitFill,
                  {
                    width: `${Math.min((h.avgWaitMinutes / 40) * 100, 100)}%`,
                    backgroundColor: h.avgWaitMinutes > 30 ? colors.danger : h.avgWaitMinutes > 20 ? colors.warning : colors.success,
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

function ForecastTab() {
  const peak = Math.max(...mockHourlyLoad.map((h) => h.patientCount));
  const peakHour = mockHourlyLoad.find((h) => h.patientCount === peak)?.hour ?? '10:00';
  const risk = peak >= 30 ? 'High' : peak >= 20 ? 'Medium' : 'Low';

  return (
    <>
      <View style={styles.forecastHero}>
        <Text style={styles.forecastLabel}>Surge forecast</Text>
        <Text style={styles.forecastRisk}>{risk}</Text>
        <Text style={styles.forecastBody}>Expected peak around {peakHour}. Prepare extra triage coverage and emergency beds.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recommended actions</Text>
        {[
          'Open one additional emergency bay before the peak hour.',
          'Keep one doctor free for critical arrivals.',
          'Enable transfer coordination if occupancy crosses 85%.',
          'Review audit log after priority overrides.',
        ].map((item) => (
          <View key={item} style={styles.checkRow}>
            <View style={styles.checkDot} />
            <Text style={styles.checkText}>{item}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

function AuditTab() {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Audit trail</Text>
      <Text style={styles.cardSubtitle}>Every high-impact action is traceable by role and timestamp.</Text>
      {mockAuditLog.map((entry, index) => (
        <View key={entry.id} style={[styles.auditRow, index < mockAuditLog.length - 1 && styles.auditRowBorder]}>
          <View style={styles.auditLabel}>
            <Text style={styles.auditLabelText}>{auditLabels[entry.action] ?? 'Action'}</Text>
          </View>
          <View style={styles.auditContent}>
            <Text style={styles.auditDetails}>{entry.details}</Text>
            <View style={styles.auditMeta}>
              <Text style={styles.auditRole}>{entry.performedByRole.toUpperCase()}</Text>
              <Text style={styles.auditTime}>
                {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info';

function KPICard({ label, value, trend, tone }: { label: string; value: string; trend?: string; tone: Tone }) {
  const color = toneColor(tone);
  return (
    <View style={[styles.kpiCard, tone === 'danger' && styles.kpiCardAlert]}>
      <View style={styles.kpiHeader}>
        <Text style={[styles.kpiTone, { color }]}>{tone.toUpperCase()}</Text>
        {trend ? <Text style={[styles.kpiTrend, { color }]}>{trend}</Text> : null}
      </View>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function toneColor(tone: Tone) {
  switch (tone) {
    case 'success':
      return colors.success;
    case 'warning':
      return colors.warning;
    case 'danger':
      return colors.danger;
    case 'info':
      return colors.info;
    default:
      return colors.primary;
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: { ...typography.displayLarge, color: colors.textPrimary, marginTop: spacing.xs },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  tabRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  tabActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  tabText: { ...typography.caption, color: colors.textSecondary },
  tabTextActive: { color: colors.primary, fontWeight: '800' },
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
  kpiTone: { ...typography.tiny, fontWeight: '800' },
  kpiTrend: { ...typography.caption, fontWeight: '800' },
  kpiValue: { ...typography.displayMedium },
  kpiLabel: { ...typography.tiny, color: colors.textSecondary, marginTop: spacing.xs },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    ...elevation.sm,
  },
  cardTitle: { ...typography.headingMedium, color: colors.textPrimary, marginBottom: spacing.xs },
  cardSubtitle: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.lg },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  checkDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success, marginRight: spacing.md },
  checkText: { ...typography.bodySmall, color: colors.textPrimary, flex: 1 },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 170, gap: 2 },
  barColumn: { alignItems: 'center', flex: 1 },
  bar: { width: '80%', borderRadius: 3, minHeight: 4 },
  barValue: { ...typography.tiny, color: colors.textTertiary, marginBottom: 4 },
  barLabel: { ...typography.tiny, color: colors.textTertiary, marginTop: 6 },
  waitRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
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
  waitValue: { ...typography.caption, color: colors.textSecondary, width: 34, textAlign: 'right' },
  forecastHero: {
    backgroundColor: colors.ai,
    borderRadius: radii.xl,
    padding: spacing.xl,
    ...elevation.md,
  },
  forecastLabel: { ...typography.caption, color: 'rgba(255,255,255,0.72)', textTransform: 'uppercase', fontWeight: '800' },
  forecastRisk: { ...typography.metricLarge, color: colors.textOnPrimary, marginTop: spacing.xs },
  forecastBody: { ...typography.bodyMedium, color: 'rgba(255,255,255,0.84)', marginTop: spacing.sm },
  auditRow: { flexDirection: 'row', paddingVertical: spacing.md },
  auditRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  auditLabel: {
    width: 86,
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginRight: spacing.md,
    alignItems: 'center',
  },
  auditLabelText: { ...typography.tiny, color: colors.primary, fontWeight: '800' },
  auditContent: { flex: 1 },
  auditDetails: { ...typography.bodySmall, color: colors.textPrimary, lineHeight: 18 },
  auditMeta: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  auditRole: { ...typography.tiny, color: colors.primary, fontWeight: '800' },
  auditTime: { ...typography.tiny, color: colors.textTertiary },
});
