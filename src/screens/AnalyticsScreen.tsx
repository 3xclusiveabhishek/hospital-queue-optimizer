import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface } from '../theme';
import { mockAuditLog, mockHourlyLoad, mockMetrics } from '../data/mock';
import { AuditAction, AuditEntry, DashboardMetrics, HourlyLoad } from '../types/domain';
import { fetchAuditLog, fetchDashboardMetrics, fetchHourlyLoad } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { USE_LIVE_API } from '../config';
import { ScreenHero } from '../components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [metrics, setMetrics] = useState<DashboardMetrics>(mockMetrics);
  const [hourlyLoad, setHourlyLoad] = useState<HourlyLoad[]>(mockHourlyLoad);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(mockAuditLog);
  const apiAvailable = useAuthStore((s) => s.apiAvailable);

  useEffect(() => {
    if (!USE_LIVE_API || !apiAvailable) return;
    (async () => {
      try {
        const [m, h, a] = await Promise.all([
          fetchDashboardMetrics(),
          fetchHourlyLoad(),
          fetchAuditLog(),
        ]);
        setMetrics(m);
        setHourlyLoad(h);
        setAuditLog(a);
      } catch {
        // keep mock fallback
      }
    })();
  }, [apiAvailable]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHero
        eyebrow="Admin analytics"
        title="Operations"
        subtitle="Throughput, resource pressure, surge risk, and safety-critical actions."
      />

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

      {activeTab === 'overview' && <OverviewTab metrics={metrics} />}
      {activeTab === 'trends' && <TrendsTab hourlyLoad={hourlyLoad} />}
      {activeTab === 'forecast' && <ForecastTab hourlyLoad={hourlyLoad} />}
      {activeTab === 'audit' && <AuditTab auditLog={auditLog} />}

      <View style={{ height: spacing['5xl'] }} />
    </ScrollView>
  );
}

function OverviewTab({ metrics }: { metrics: DashboardMetrics }) {
  return (
    <>
      <View style={styles.kpiGrid}>
        <KPICard label="Patients seen" value={metrics.patientsSeenToday.toString()} trend="+12%" tone="success" />
        <KPICard label="Avg wait" value={`${metrics.avgWaitMinutes} min`} trend="-8%" tone="warning" />
        <KPICard label="Occupancy" value={`${metrics.occupancyPercentage}%`} tone="primary" />
        <KPICard label="Critical active" value={metrics.criticalCasesActive.toString()} tone="danger" />
        <KPICard label="Triage SLA" value={`${metrics.triageWithin10MinutesPercentage}%`} trend="+3%" tone="success" />
        <KPICard label="Bed turnover" value={metrics.bedTurnoverRate.toString()} tone="info" />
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

function TrendsTab({ hourlyLoad }: { hourlyLoad: HourlyLoad[] }) {
  const maxCount = Math.max(...hourlyLoad.map((h) => h.patientCount));
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Patient load today</Text>
        <Text style={styles.cardSubtitle}>Hourly arrivals with peak load highlighted.</Text>
        <View style={styles.barChart}>
          {hourlyLoad.map((h) => {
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
        {hourlyLoad.map((h) => (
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

function ForecastTab({ hourlyLoad }: { hourlyLoad: HourlyLoad[] }) {
  const peak = Math.max(...hourlyLoad.map((h) => h.patientCount));
  const peakHour = hourlyLoad.find((h) => h.patientCount === peak)?.hour ?? '10:00';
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

function AuditTab({ auditLog }: { auditLog: AuditEntry[] }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Audit trail</Text>
      <Text style={styles.cardSubtitle}>Every high-impact action is traceable by role and timestamp.</Text>
      {auditLog.map((entry, index) => (
        <View key={entry.id} style={[styles.auditRow, index < auditLog.length - 1 && styles.auditRowBorder]}>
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
    borderRadius: radii.full,
    alignItems: 'center',
    backgroundColor: glassSurface.tint,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
  },
  tabActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  tabText: { ...typography.caption, color: colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: colors.textOnPrimary, fontWeight: '600' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  kpiCard: {
    width: '47%',
    backgroundColor: glassSurface.tint,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  kpiCardAlert: { borderWidth: glassBorder.width, borderColor: 'rgba(239,68,68,0.3)' },
  kpiHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  kpiTone: { ...typography.tiny, fontWeight: '800' },
  kpiTrend: { ...typography.caption, fontWeight: '800' },
  kpiValue: { ...typography.displayMedium },
  kpiLabel: { ...typography.tiny, color: colors.textSecondary, marginTop: spacing.xs },
  card: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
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
    backgroundColor: glassBorder.colorLight,
    borderRadius: 3,
    overflow: 'hidden',
    marginHorizontal: spacing.sm,
  },
  waitFill: { height: '100%', borderRadius: 3 },
  waitValue: { ...typography.caption, color: colors.textSecondary, width: 34, textAlign: 'right' },
  forecastHero: {
    backgroundColor: glassSurface.tintStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    ...glassElevation.md,
  },
  forecastLabel: { ...typography.caption, color: 'rgba(255,255,255,0.72)', textTransform: 'uppercase', fontWeight: '800' },
  forecastRisk: { ...typography.metricLarge, color: colors.textOnPrimary, marginTop: spacing.xs },
  forecastBody: { ...typography.bodyMedium, color: 'rgba(255,255,255,0.84)', marginTop: spacing.sm },
  auditRow: { flexDirection: 'row', paddingVertical: spacing.md },
  auditRowBorder: { borderBottomWidth: 1, borderBottomColor: glassBorder.colorLight },
  auditLabel: {
    width: 86,
    alignSelf: 'flex-start',
    backgroundColor: glassSurface.tintPrimary,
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
