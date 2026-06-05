import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { QueueTicketCard } from '../components/QueueTicketCard';
import { useAuthStore } from '../store/authStore';
import { useQueueStore } from '../store/queueStore';
import { useResourceStore } from '../store/resourceStore';
import { useHospitalStore } from '../store/hospitalStore';
import { mockMetrics } from '../data/mock';

export function OverviewScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { filteredTickets, loadQueue } = useQueueStore();
  const { snapshot, loadResources } = useResourceStore();
  const { hospitals, reports, loadHospitals, submitHospitalReport } = useHospitalStore();

  const [selectedHospitalId, setSelectedHospitalId] = useState('');
  const [occupancyOption, setOccupancyOption] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [waitTimeOption, setWaitTimeOption] = useState<'short' | 'medium' | 'long'>('medium');
  const [reportMessage, setReportMessage] = useState('');
  const [reportRating, setReportRating] = useState(4);

  useEffect(() => {
    loadQueue();
    loadResources();
    loadHospitals();
  }, []);

  useEffect(() => {
    if (!selectedHospitalId && hospitals.length > 0) {
      setSelectedHospitalId(hospitals[0].id);
    }
  }, [hospitals, selectedHospitalId]);

  const nearestHospitals = hospitals
    .slice()
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 3);

  const recentReports = reports.slice(0, 3);
  const selectedHospital = hospitals.find((hospital) => hospital.id === selectedHospitalId);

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

      <Text style={styles.sectionTitle}>Nearest Hospitals</Text>
      <View style={styles.hospitalGrid}>
        {nearestHospitals.map((hospital) => (
          <View key={hospital.id} style={styles.hospitalCard}>
            <View style={styles.hospitalHeader}>
              <Text style={styles.hospitalName}>{hospital.name}</Text>
              <Text style={styles.hospitalDistance}>{hospital.distanceKm.toFixed(1)} km</Text>
            </View>
            <Text style={styles.hospitalAddress}>{hospital.address}</Text>
            <View style={styles.hospitalMetaRow}>
              <Text style={styles.hospitalMetaText}>Occupancy {hospital.occupancyPct}%</Text>
              <Text style={styles.hospitalMetaText}>{hospital.averageWaitMinutes} min</Text>
            </View>
            <View style={styles.hospitalMetaRow}>
              <Text style={styles.hospitalRating}>⭐ {hospital.userRating.toFixed(1)}</Text>
              <Text style={styles.hospitalStatus}> {hospital.status === 'high' ? 'High load' : hospital.status === 'moderate' ? 'Moderate load' : 'Low load'}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Live Hospital Report</Text>
        <Text style={styles.cardSubtitle}>
          Share a live occupancy update or review for the nearest hospital.
        </Text>

        <View style={styles.hospitalSelectRow}>
          {hospitals.map((hospital) => (
            <Pressable
              key={hospital.id}
              style={[
                styles.hospitalSelectItem,
                selectedHospitalId === hospital.id && styles.hospitalSelectItemActive,
              ]}
              onPress={() => setSelectedHospitalId(hospital.id)}
            >
              <Text
                style={[
                  styles.hospitalSelectLabel,
                  selectedHospitalId === hospital.id && styles.hospitalSelectLabelActive,
                ]}
              >
                {hospital.name}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Current load</Text>
          <View style={styles.optionRow}>
            {[
              { label: 'Low', value: 'low' as const },
              { label: 'Moderate', value: 'moderate' as const },
              { label: 'High', value: 'high' as const },
            ].map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.optionButton,
                  occupancyOption === option.value && styles.optionButtonActive,
                ]}
                onPress={() => setOccupancyOption(option.value)}
              >
                <Text
                  style={[
                    styles.optionText,
                    occupancyOption === option.value && styles.optionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Wait time</Text>
          <View style={styles.optionRow}>
            {[
              { label: 'Fast', value: 'short' as const },
              { label: 'Moderate', value: 'medium' as const },
              { label: 'Long', value: 'long' as const },
            ].map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.optionButton,
                  waitTimeOption === option.value && styles.optionButtonActive,
                ]}
                onPress={() => setWaitTimeOption(option.value)}
              >
                <Text
                  style={[
                    styles.optionText,
                    waitTimeOption === option.value && styles.optionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>How was it?</Text>
          <TextInput
            style={[styles.inputField, styles.textArea]}
            placeholder="Optional feedback for other patients"
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={3}
            value={reportMessage}
            onChangeText={setReportMessage}
          />
        </View>

        <View style={styles.ratingRow}>
          <Text style={styles.inputLabel}>Stars</Text>
          <View style={styles.ratingControls}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <Pressable
                key={rating}
                style={[
                  styles.ratingButton,
                  reportRating === rating && styles.ratingButtonActive,
                ]}
                onPress={() => setReportRating(rating)}
              >
                <Text
                  style={[
                    styles.ratingButtonText,
                    reportRating === rating && styles.ratingButtonTextActive,
                  ]}
                >
                  {rating}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          style={styles.submitButton}
          onPress={() => {
            if (!selectedHospital) {
              Alert.alert('Select hospital', 'Please pick the hospital you are reporting for.');
              return;
            }

            const occupancy =
              occupancyOption === 'low' ? 45 : occupancyOption === 'moderate' ? 72 : 92;

            submitHospitalReport({
              hospitalId: selectedHospital.id,
              reporterName: user?.name ?? 'Anonymous',
              reportedOccupancy: occupancy,
              rating: reportRating,
              comments: reportMessage.trim() || `${occupancyOption} load, ${waitTimeOption} wait`,
            });
            setReportMessage('');
            setReportRating(4);
            setOccupancyOption('moderate');
            setWaitTimeOption('medium');
            Alert.alert('Report submitted', 'Thanks for sharing a quick update.');
          }}
        >
          <Text style={styles.submitButtonText}>Submit Report</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Recent Community Reports</Text>
      {recentReports.length > 0 ? (
        recentReports.map((report) => {
          const hospital = hospitals.find((h) => h.id === report.hospitalId);
          return (
            <View key={report.id} style={styles.reportCard}>
              <View style={styles.reportHeader}>
                <Text style={styles.reportHospital}>{hospital?.name ?? 'Hospital'}</Text>
                <Text style={styles.reportTime}>{new Date(report.createdAt).toLocaleTimeString()}</Text>
              </View>
              <Text style={styles.reportMeta}>
                {report.reporterName} · {report.rating}⭐ · {report.reportedOccupancy}% occupancy
              </Text>
              <Text style={styles.reportText}>{report.comments}</Text>
            </View>
          );
        })
      ) : (
        <Text style={styles.noReports}>No reports submitted yet.</Text>
      )}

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
  hospitalGrid: {
    flexDirection: 'column',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  hospitalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    ...elevation.sm,
  },
  hospitalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  hospitalName: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontWeight: '700',
    flex: 1,
    marginRight: spacing.sm,
  },
  hospitalDistance: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hospitalAddress: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  hospitalMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  hospitalMetaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hospitalRating: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '700',
  },
  hospitalStatus: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...elevation.sm,
  },
  cardTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  cardSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  hospitalSelectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  hospitalSelectItem: {
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background,
  },
  hospitalSelectItemActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  hospitalSelectLabel: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  hospitalSelectLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  inputField: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    ...typography.bodyMedium,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  ratingRow: {
    marginBottom: spacing.lg,
  },
  ratingControls: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  optionButton: {
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  optionButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  optionText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  optionTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  ratingButton: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  ratingButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  ratingButtonText: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  ratingButtonTextActive: {
    color: colors.textOnPrimary,
    fontWeight: '700',
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  submitButtonText: {
    ...typography.bodyMedium,
    color: colors.textOnPrimary,
    fontWeight: '700',
  },
  reportCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...elevation.sm,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  reportHospital: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  reportTime: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  reportMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  reportText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  noReports: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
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
