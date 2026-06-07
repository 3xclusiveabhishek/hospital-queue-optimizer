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
import { AnimatedCounter } from '../components/AnimatedCounter';
import { QueueTicketCard } from '../components/QueueTicketCard';
import { useAuthStore } from '../store/authStore';
import { useQueueStore } from '../store/queueStore';
import { useResourceStore } from '../store/resourceStore';
import { useHospitalStore } from '../store/hospitalStore';
import { mockHourlyLoad, mockMetrics } from '../data/mock';
import { DashboardMetrics, QueuePriority, QueueTicket, UserRole } from '../types/domain';
import { fetchDashboardMetrics } from '../services/api';
import { USE_LIVE_API } from '../config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface, priorityColors } from '../theme';

const roleCopy: Record<UserRole, { title: string; subtitle: string; focus: string }> = {
  patient: {
    title: 'Patient Queue Companion',
    subtitle: 'Track your token, wait time, and nearby hospital load.',
    focus: 'Self check-in and live updates',
  },
  nurse: {
    title: 'Triage Command Center',
    subtitle: 'Catch critical arrivals, score symptoms, and keep the queue moving.',
    focus: 'AI assisted nurse triage',
  },
  doctor: {
    title: 'Doctor Worklist',
    subtitle: 'See assigned patients, urgent cases, and treatment flow.',
    focus: 'Next patient and care status',
  },
  admin: {
    title: 'Operations Dashboard',
    subtitle: 'Monitor wait times, resource pressure, surge risk, and audit readiness.',
    focus: 'Hospital throughput and audit',
  },
};

export function OverviewScreen() {
  const insets = useSafeAreaInsets();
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
  const [metrics, setMetrics] = useState<DashboardMetrics>(mockMetrics);
  const apiAvailable = useAuthStore((s) => s.apiAvailable);

  useEffect(() => {
    loadQueue();
    loadResources();
    loadHospitals();
  }, []);

  useEffect(() => {
    if (!USE_LIVE_API || !apiAvailable) return;
    fetchDashboardMetrics()
      .then(setMetrics)
      .catch(() => {});
  }, [apiAvailable]);

  useEffect(() => {
    if (!selectedHospitalId && hospitals.length > 0) {
      setSelectedHospitalId(hospitals[0].id);
    }
  }, [hospitals, selectedHospitalId]);

  const role = user?.role ?? 'patient';
  const copy = roleCopy[role];
  const criticalTickets = filteredTickets.filter((t) => t.priority === 'critical');
  const waitingTickets = filteredTickets.filter((t) => t.status === 'waiting' || t.status === 'triaged');
  const nextTicket = filteredTickets.find((t) => t.queuePosition === 1) ?? filteredTickets[0];
  const patientTicket = filteredTickets.find((t) => t.patientName === user?.name) ?? filteredTickets[0];
  const assignedTickets = filteredTickets.filter((t) => t.status === 'assigned' || t.status === 'in_treatment');
  const nearestHospitals = hospitals.slice().sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 3);
  const selectedHospital = hospitals.find((hospital) => hospital.id === selectedHospitalId);
  const recentReports = reports.slice(0, 3);
  const surgeRisk = getSurgeRisk();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>{copy.focus}</Text>
          <Text style={styles.title}>{copy.title}</Text>
          <Text style={styles.subtitle}>{copy.subtitle}</Text>
          <View style={styles.identityRow}>
            <Text style={styles.identityName}>{user?.name ?? 'Demo User'}</Text>
            <View style={[styles.roleBadge, { backgroundColor: glassSurface.tint, borderColor: glassBorder.color }]}>
              <Text style={styles.roleText}>{role.toUpperCase()}</Text>
            </View>
          </View>
        </View>
        <Pressable style={({ pressed }) => [styles.logoutBtn, pressed && styles.pressed]} onPress={logout}>
          <Text style={styles.logoutText}>Sign out</Text>
        </Pressable>
      </View>

      <View style={styles.kpiGrid}>
        <MetricCard label="Active queue" value={metrics.activeQueue} tone="primary" />
        <MetricCard label="Avg wait" value={metrics.avgWaitMinutes} suffix=" min" tone="warning" />
        <MetricCard label="Occupancy" value={metrics.occupancyPercentage} suffix="%" tone="info" />
        <MetricCard label="Critical" value={criticalTickets.length} tone="danger" />
      </View>

      {role === 'patient' && patientTicket ? (
        <PatientDashboard
          ticket={patientTicket}
          hospitals={nearestHospitals}
          recentReports={recentReports}
          selectedHospitalId={selectedHospitalId}
          selectedHospital={selectedHospital}
          occupancyOption={occupancyOption}
          waitTimeOption={waitTimeOption}
          reportMessage={reportMessage}
          reportRating={reportRating}
          onSelectHospital={setSelectedHospitalId}
          onOccupancyChange={setOccupancyOption}
          onWaitChange={setWaitTimeOption}
          onMessageChange={setReportMessage}
          onRatingChange={setReportRating}
          onSubmit={() => {
            if (!selectedHospital) {
              Alert.alert('Select hospital', 'Please pick the hospital you are reporting for.');
              return;
            }
            const occupancy = occupancyOption === 'low' ? 45 : occupancyOption === 'moderate' ? 72 : 92;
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
            Alert.alert('Report submitted', 'Thanks for sharing a live update.');
          }}
        />
      ) : null}

      {role === 'nurse' ? (
        <NurseDashboard criticalTickets={criticalTickets} waitingTickets={waitingTickets} nextTicket={nextTicket} />
      ) : null}

      {role === 'doctor' ? (
        <DoctorDashboard assignedTickets={assignedTickets} nextTicket={nextTicket} />
      ) : null}

      {role === 'admin' ? (
        <AdminDashboard
          criticalTickets={criticalTickets}
          surgeRisk={surgeRisk}
          availableBeds={snapshot.availableBeds}
          totalBeds={snapshot.totalBeds}
          availableDoctors={snapshot.availableDoctors}
          totalDoctors={snapshot.totalDoctors}
        />
      ) : null}

      {role !== 'patient' ? (
        <>
          <Text style={styles.sectionTitle}>Resource pressure</Text>
          <View style={styles.resourceRow}>
            <ResourceMini label="Doctors" available={snapshot.availableDoctors} total={snapshot.totalDoctors} color={colors.success} />
            <ResourceMini label="Beds" available={snapshot.availableBeds} total={snapshot.totalBeds} color={colors.primary} />
            <ResourceMini label="Ventilators" available={snapshot.availableVentilators} total={snapshot.totalVentilators} color={colors.warning} />
          </View>

          <Text style={styles.sectionTitle}>Critical cases</Text>
          {criticalTickets.length > 0 ? (
            criticalTickets.map((ticket) => <QueueTicketCard key={ticket.id} ticket={ticket} compact />)
          ) : (
            <EmptyCard title="No critical cases" body="The active queue has no critical patients right now." />
          )}
        </>
      ) : null}

      <View style={{ height: spacing['4xl'] }} />
    </ScrollView>
  );
}

function PatientDashboard({
  ticket,
  hospitals,
  recentReports,
  selectedHospitalId,
  selectedHospital,
  occupancyOption,
  waitTimeOption,
  reportMessage,
  reportRating,
  onSelectHospital,
  onOccupancyChange,
  onWaitChange,
  onMessageChange,
  onRatingChange,
  onSubmit,
}: {
  ticket: QueueTicket;
  hospitals: ReturnType<typeof useHospitalStore.getState>['hospitals'];
  recentReports: ReturnType<typeof useHospitalStore.getState>['reports'];
  selectedHospitalId: string;
  selectedHospital?: ReturnType<typeof useHospitalStore.getState>['hospitals'][number];
  occupancyOption: 'low' | 'moderate' | 'high';
  waitTimeOption: 'short' | 'medium' | 'long';
  reportMessage: string;
  reportRating: number;
  onSelectHospital: (id: string) => void;
  onOccupancyChange: (value: 'low' | 'moderate' | 'high') => void;
  onWaitChange: (value: 'short' | 'medium' | 'long') => void;
  onMessageChange: (value: string) => void;
  onRatingChange: (value: number) => void;
  onSubmit: () => void;
}) {
  return (
    <>
      <View style={styles.heroCard}>
        <View>
          <Text style={styles.heroLabel}>Your token</Text>
          <Text style={styles.tokenNumber}>#{ticket.tokenNumber}</Text>
        </View>
        <View style={styles.heroStats}>
          <Text style={styles.heroStatValue}>{ticket.queuePosition || 'Now'}</Text>
          <Text style={styles.heroStatLabel}>position</Text>
          <Text style={styles.heroStatValue}>{ticket.estimatedWaitMinutes}m</Text>
          <Text style={styles.heroStatLabel}>ETA</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Nearby hospitals</Text>
      {hospitals.map((hospital) => (
        <View key={hospital.id} style={styles.hospitalCard}>
          <View style={styles.hospitalHeader}>
            <Text style={styles.cardTitle}>{hospital.name}</Text>
            <LoadBadge status={hospital.status} />
          </View>
          <Text style={styles.cardBody}>{hospital.address}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{hospital.distanceKm.toFixed(1)} km away</Text>
            <Text style={styles.metaText}>{hospital.averageWaitMinutes} min avg wait</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${hospital.occupancyPct}%`, backgroundColor: loadColor(hospital.status) }]} />
          </View>
        </View>
      ))}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Live hospital report</Text>
        <Text style={styles.cardBody}>Share a quick crowd update for other patients.</Text>
        <View style={styles.optionWrap}>
          {hospitals.map((hospital) => (
            <Pressable
              key={hospital.id}
              style={[styles.optionChip, selectedHospitalId === hospital.id && styles.optionChipActive]}
              onPress={() => onSelectHospital(hospital.id)}
            >
              <Text style={[styles.optionText, selectedHospitalId === hospital.id && styles.optionTextActive]}>
                {hospital.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <SegmentedControl
          label="Current load"
          value={occupancyOption}
          options={[
            { label: 'Low', value: 'low' },
            { label: 'Moderate', value: 'moderate' },
            { label: 'High', value: 'high' },
          ]}
          onChange={onOccupancyChange}
        />
        <SegmentedControl
          label="Wait time"
          value={waitTimeOption}
          options={[
            { label: 'Fast', value: 'short' },
            { label: 'Moderate', value: 'medium' },
            { label: 'Long', value: 'long' },
          ]}
          onChange={onWaitChange}
        />
        <TextInput
          style={styles.textArea}
          placeholder="Optional feedback"
          placeholderTextColor={colors.textTertiary}
          value={reportMessage}
          onChangeText={onMessageChange}
          multiline
        />
        <View style={styles.ratingRow}>
          <Text style={styles.fieldLabel}>Rating</Text>
          {[1, 2, 3, 4, 5].map((rating) => (
            <Pressable
              key={rating}
              style={[styles.ratingButton, reportRating === rating && styles.ratingButtonActive]}
              onPress={() => onRatingChange(rating)}
            >
              <Text style={[styles.ratingText, reportRating === rating && styles.ratingTextActive]}>{rating}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={styles.primaryButton} onPress={onSubmit}>
          <Text style={styles.primaryButtonText}>Submit report</Text>
        </Pressable>
        {selectedHospital ? <Text style={styles.microCopy}>Selected: {selectedHospital.name}</Text> : null}
      </View>

      <Text style={styles.sectionTitle}>Recent reports</Text>
      {recentReports.map((report) => (
        <View key={report.id} style={styles.reportCard}>
          <Text style={styles.cardTitle}>{report.reporterName}</Text>
          <Text style={styles.cardBody}>{report.rating}/5 rating - {report.reportedOccupancy}% occupancy</Text>
          <Text style={styles.reportText}>{report.comments}</Text>
        </View>
      ))}
    </>
  );
}

function NurseDashboard({
  criticalTickets,
  waitingTickets,
  nextTicket,
}: {
  criticalTickets: QueueTicket[];
  waitingTickets: QueueTicket[];
  nextTicket?: QueueTicket;
}) {
  return (
    <>
      <View style={styles.workbench}>
        <Text style={styles.cardTitle}>Triage workbench</Text>
        <Text style={styles.cardBody}>Rule score is active now. AI suggestion is ready as a human-reviewed placeholder for Phase 5.</Text>
        <View style={styles.insightGrid}>
          <Insight label="Critical alerts" value={criticalTickets.length.toString()} tone="danger" />
          <Insight label="Waiting triage" value={waitingTickets.length.toString()} tone="warning" />
          <Insight label="Target SLA" value="10m" tone="success" />
        </View>
      </View>
      {nextTicket ? (
        <>
          <Text style={styles.sectionTitle}>Next triage candidate</Text>
          <QueueTicketCard ticket={nextTicket} />
        </>
      ) : null}
    </>
  );
}

function DoctorDashboard({
  assignedTickets,
  nextTicket,
}: {
  assignedTickets: QueueTicket[];
  nextTicket?: QueueTicket;
}) {
  return (
    <>
      <View style={styles.workbench}>
        <Text style={styles.cardTitle}>Care worklist</Text>
        <Text style={styles.cardBody}>Prioritize assigned cases first, then pull the next highest-risk patient from the queue.</Text>
        <View style={styles.insightGrid}>
          <Insight label="Assigned" value={assignedTickets.length.toString()} tone="primary" />
          <Insight label="In treatment" value={assignedTickets.filter((t) => t.status === 'in_treatment').length.toString()} tone="success" />
          <Insight label="Next ETA" value={`${nextTicket?.estimatedWaitMinutes ?? 0}m`} tone="warning" />
        </View>
      </View>
      <Text style={styles.sectionTitle}>Assigned patients</Text>
      {assignedTickets.length > 0 ? (
        assignedTickets.map((ticket) => <QueueTicketCard key={ticket.id} ticket={ticket} />)
      ) : (
        <EmptyCard title="No assigned patients" body="Pick up the next case from the priority queue." />
      )}
    </>
  );
}

function AdminDashboard({
  criticalTickets,
  surgeRisk,
  availableBeds,
  totalBeds,
  availableDoctors,
  totalDoctors,
}: {
  criticalTickets: QueueTicket[];
  surgeRisk: string;
  availableBeds: number;
  totalBeds: number;
  availableDoctors: number;
  totalDoctors: number;
}) {
  const bedPressure = totalBeds > 0 ? Math.round(((totalBeds - availableBeds) / totalBeds) * 100) : 0;
  const doctorPressure = totalDoctors > 0 ? Math.round(((totalDoctors - availableDoctors) / totalDoctors) * 100) : 0;

  return (
    <View style={styles.workbench}>
      <Text style={styles.cardTitle}>Executive snapshot</Text>
      <Text style={styles.cardBody}>Built from the system design: queue, resources, analytics, surge, and audit in one view.</Text>
      <View style={styles.insightGrid}>
        <Insight label="Surge risk" value={surgeRisk} tone={surgeRisk === 'High' ? 'danger' : 'warning'} />
        <Insight label="Bed pressure" value={`${bedPressure}%`} tone={bedPressure > 80 ? 'danger' : 'primary'} />
        <Insight label="Doctor load" value={`${doctorPressure}%`} tone="info" />
        <Insight label="Critical active" value={criticalTickets.length.toString()} tone="danger" />
      </View>
    </View>
  );
}

function MetricCard({ label, value, suffix = '', tone }: { label: string; value: number; suffix?: string; tone: Tone }) {
  return (
    <View style={[styles.metricCard, { borderColor: toneColor(tone) }]}>
      <AnimatedCounter value={value} suffix={suffix} style={[styles.metricValue, { color: toneColor(tone) }]} label={label} />
    </View>
  );
}

function ResourceMini({ label, available, total, color }: { label: string; available: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((available / total) * 100) : 0;
  return (
    <View style={[styles.resourceCard, { borderColor: color }]}>
      <Text style={styles.resourceCount}>{available}/{total}</Text>
      <Text style={styles.resourceLabel}>{label}</Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segmentBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.optionWrap}>
        {options.map((option) => (
          <Pressable
            key={option.value}
            style={[styles.optionChip, value === option.value && styles.optionChipActive]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.optionText, value === option.value && styles.optionTextActive]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info';

function Insight({ label, value, tone }: { label: string; value: string; tone: Tone }) {
  return (
    <View style={[styles.insightCard, { borderColor: toneColor(tone) }]}>
      <Text style={[styles.insightValue, { color: toneColor(tone) }]}>{value}</Text>
      <Text style={styles.insightLabel}>{label}</Text>
    </View>
  );
}

function EmptyCard({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardBody}>{body}</Text>
    </View>
  );
}

function LoadBadge({ status }: { status: 'low' | 'moderate' | 'high' }) {
  return (
    <View style={[styles.loadBadge, { backgroundColor: loadBg(status) }]}>
      <Text style={[styles.loadText, { color: loadColor(status) }]}>{status.toUpperCase()}</Text>
    </View>
  );
}

function getSurgeRisk() {
  const peak = Math.max(...mockHourlyLoad.map((h) => h.patientCount));
  if (peak >= 30) return 'High';
  if (peak >= 20) return 'Medium';
  return 'Low';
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

function loadColor(status: 'low' | 'moderate' | 'high') {
  if (status === 'high') return colors.danger;
  if (status === 'moderate') return colors.warning;
  return colors.success;
}

function loadBg(status: 'low' | 'moderate' | 'high') {
  if (status === 'high') return colors.dangerBg;
  if (status === 'moderate') return colors.warningBg;
  return colors.successBg;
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
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.textTertiary,
  },
  title: {
    ...typography.displayLarge,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  identityName: {
    ...typography.headingSmall,
    color: colors.textPrimary,
  },
  roleBadge: {
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderWidth: glassBorder.base,
    ...glassElevation.sm,
  },
  roleText: {
    ...typography.tiny,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  logoutBtn: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    alignSelf: 'flex-start',
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  logoutText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.72,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  metricCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  metricValue: {
    ...typography.displayMedium,
  },
  heroCard: {
    backgroundColor: colors.surfaceDark,
    borderRadius: radii.xl,
    padding: spacing['2xl'],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...glassElevation.md,
  },
  heroLabel: {
    ...typography.bodySmall,
    color: 'rgba(255,255,255,0.76)',
  },
  tokenNumber: {
    ...typography.metricLarge,
    color: colors.textOnPrimary,
  },
  heroStats: {
    alignItems: 'flex-end',
  },
  heroStatValue: {
    ...typography.headingLarge,
    color: colors.textOnPrimary,
  },
  heroStatLabel: {
    ...typography.tiny,
    color: 'rgba(255,255,255,0.72)',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  workbench: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.width,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  cardTitle: {
    ...typography.headingMedium,
    color: colors.textPrimary,
  },
  cardBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  hospitalCard: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  hospitalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  loadBadge: {
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  loadText: {
    ...typography.tiny,
    fontWeight: '800',
  },
  progressTrack: {
    height: 6,
    backgroundColor: glassBorder.colorLight,
    borderRadius: radii.full,
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.full,
  },
  optionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  optionChip: {
    borderWidth: 1,
    borderColor: glassBorder.color,
    backgroundColor: glassSurface.tintLight,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionChipActive: {
    borderColor: colors.primary,
    backgroundColor: glassSurface.tintPrimary,
  },
  optionText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  optionTextActive: {
    color: colors.primary,
    fontWeight: '800',
  },
  segmentBlock: {
    marginTop: spacing.lg,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  textArea: {
    minHeight: 88,
    borderWidth: glassBorder.width,
    borderColor: glassBorder.color,
    borderRadius: radii.md,
    padding: spacing.md,
    color: colors.textPrimary,
    backgroundColor: glassSurface.tintLight,
    marginTop: spacing.lg,
    textAlignVertical: 'top',
    ...typography.bodyMedium,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  ratingButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    borderWidth: glassBorder.width,
    borderColor: glassBorder.color,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: glassSurface.tint,
  },
  ratingButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  ratingText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  ratingTextActive: {
    color: colors.textOnPrimary,
    fontWeight: '800',
  },
  primaryButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    borderWidth: glassBorder.base,
    borderColor: glassBorder.colorFocus,
    ...glassElevation.sm,
  },
  primaryButtonText: {
    ...typography.buttonLarge,
    color: colors.textOnPrimary,
  },
  microCopy: {
    ...typography.tiny,
    color: colors.textTertiary,
    marginTop: spacing.sm,
  },
  reportCard: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  reportText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  insightGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  insightCard: {
    width: '47%',
    borderWidth: glassBorder.base,
    borderRadius: radii.lg,
    padding: spacing.md,
    backgroundColor: glassSurface.tintLight,
  },
  insightValue: {
    ...typography.headingLarge,
  },
  insightLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  resourceRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  resourceCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  resourceCount: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  resourceLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
