import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, glassElevation, glassBorder, glassSurface, layout } from '../theme';
import { ScreenHero } from '../components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResourceStore } from '../store/resourceStore';
import { useQueueStore } from '../store/queueStore';
import { Bed, Doctor, Equipment, ResourceStatus } from '../types/domain';

type TabKey = 'doctors' | 'beds' | 'equipment';

const statusColors: Record<ResourceStatus, { bg: string; text: string; label: string }> = {
  available: { bg: colors.successBg, text: colors.success, label: 'Available' },
  occupied: { bg: colors.dangerBg, text: colors.danger, label: 'Occupied' },
  maintenance: { bg: colors.warningBg, text: colors.warning, label: 'Maintenance' },
  reserved: { bg: colors.infoBg, text: colors.info, label: 'Reserved' },
};

export function ResourcesScreen() {
  const insets = useSafeAreaInsets();
  const { doctors, beds, equipment, snapshot, loadResources } = useResourceStore();
  const { filteredTickets, loadQueue } = useQueueStore();
  const [activeTab, setActiveTab] = useState<TabKey>('doctors');

  useEffect(() => {
    loadResources();
    loadQueue();
  }, []);

  const nextCritical = filteredTickets.find((ticket) => ticket.priority === 'critical' && ticket.status !== 'in_treatment');
  const availableDoctor = doctors.find((doctor) => doctor.status === 'available');
  const availableBed = beds.find((bed) => bed.status === 'available' && (bed.type === 'emergency' || bed.type === 'icu'));
  const availableVentilator = equipment.find((item) => item.type === 'ventilator' && item.status === 'available');
  const overallOccupancy = snapshot.totalBeds > 0
    ? Math.round(((snapshot.totalBeds - snapshot.availableBeds) / snapshot.totalBeds) * 100)
    : 0;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHero
        eyebrow="Resource allocation"
        title="Capacity"
        subtitle="Match critical patients to beds, staff, and equipment before the queue stalls."
      />

      <View style={styles.summaryRow}>
        <SummaryCard title="Doctors" available={snapshot.availableDoctors} total={snapshot.totalDoctors} accentColor={colors.success} />
        <SummaryCard title="Beds" available={snapshot.availableBeds} total={snapshot.totalBeds} accentColor={colors.primary} />
        <SummaryCard title="Ventilators" available={snapshot.availableVentilators} total={snapshot.totalVentilators} accentColor={colors.warning} />
      </View>

      <View style={styles.recommendationCard}>
        <Text style={styles.cardTitle}>Recommended assignment</Text>
        {nextCritical ? (
          <>
            <Text style={styles.recommendationName}>{nextCritical.patientName}</Text>
            <Text style={styles.cardBody}>{nextCritical.symptoms}</Text>
            <View style={styles.assignmentGrid}>
              <Assignment label="Doctor" value={availableDoctor?.name ?? 'No doctor free'} urgent={!availableDoctor} />
              <Assignment label="Bed" value={availableBed ? `${availableBed.ward} ${availableBed.bedNumber}` : 'Transfer needed'} urgent={!availableBed} />
              <Assignment label="Equipment" value={availableVentilator?.name ?? 'No ventilator free'} urgent={!availableVentilator} />
            </View>
          </>
        ) : (
          <Text style={styles.cardBody}>No critical patient is waiting for immediate allocation.</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Capacity pressure</Text>
        <OccupancyBar label="Emergency" percentage={snapshot.emergencyOccupancy} />
        <OccupancyBar label="ICU" percentage={snapshot.icuOccupancy} />
        <OccupancyBar label="Overall" percentage={overallOccupancy} />
        {overallOccupancy >= 80 ? (
          <View style={styles.transferAlert}>
            <Text style={styles.transferTitle}>Transfer coordination recommended</Text>
            <Text style={styles.transferBody}>Overall occupancy is high. Show nearby hospitals to route overflow safely.</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.tabRow}>
        {([
          { key: 'doctors' as TabKey, label: `Doctors (${doctors.length})` },
          { key: 'beds' as TabKey, label: `Beds (${beds.length})` },
          { key: 'equipment' as TabKey, label: `Equipment (${equipment.length})` },
        ]).map((tab) => (
          <Pressable key={tab.key} style={[styles.tab, activeTab === tab.key && styles.tabActive]} onPress={() => setActiveTab(tab.key)}>
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </Pressable>
        ))}
      </View>

      {activeTab === 'doctors' && doctors.map((doc) => <DoctorCard key={doc.id} doctor={doc} />)}
      {activeTab === 'beds' && beds.map((bed) => <BedCard key={bed.id} bed={bed} />)}
      {activeTab === 'equipment' && equipment.map((eq) => <EquipmentCard key={eq.id} equipment={eq} />)}

      <View style={{ height: spacing['5xl'] }} />
    </ScrollView>
  );
}

function SummaryCard({ title, available, total, accentColor }: { title: string; available: number; total: number; accentColor: string }) {
  const pct = total > 0 ? Math.round((available / total) * 100) : 0;
  return (
    <View style={styles.summaryCard}>
      <Text style={[styles.summaryValue, { color: accentColor }]}>{available}</Text>
      <Text style={styles.summaryTotal}>of {total}</Text>
      <Text style={styles.summaryLabel}>{title}</Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: accentColor }]} />
      </View>
    </View>
  );
}

function Assignment({ label, value, urgent }: { label: string; value: string; urgent?: boolean }) {
  return (
    <View style={[styles.assignmentCard, urgent && styles.assignmentUrgent]}>
      <Text style={styles.assignmentLabel}>{label}</Text>
      <Text style={[styles.assignmentValue, urgent && styles.assignmentValueUrgent]}>{value}</Text>
    </View>
  );
}

function OccupancyBar({ label, percentage }: { label: string; percentage: number }) {
  const barColor = percentage >= 85 ? colors.danger : percentage >= 60 ? colors.warning : colors.success;
  return (
    <View style={styles.occupancyRow}>
      <Text style={styles.occupancyLabel}>{label}</Text>
      <View style={styles.occupancyTrack}>
        <View style={[styles.occupancyFill, { width: `${Math.min(percentage, 100)}%`, backgroundColor: barColor }]} />
      </View>
      <Text style={[styles.occupancyPct, { color: barColor }]}>{percentage}%</Text>
    </View>
  );
}

function DoctorCard({ doctor }: { doctor: Doctor }) {
  const sc = statusColors[doctor.status];
  return (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <View style={styles.resourceTextBlock}>
          <Text style={styles.resourceName}>{doctor.name}</Text>
          <Text style={styles.resourceMeta}>{doctor.specialization}</Text>
          <Text style={styles.resourceMeta}>Active patients: {doctor.activeTickets}</Text>
        </View>
        <StatusBadge bg={sc.bg} text={sc.text} label={sc.label} />
      </View>
    </View>
  );
}

function BedCard({ bed }: { bed: Bed }) {
  const sc = statusColors[bed.status];
  return (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <View style={styles.resourceTextBlock}>
          <Text style={styles.resourceName}>Bed {bed.bedNumber}</Text>
          <Text style={styles.resourceMeta}>{bed.ward} - {bed.type.toUpperCase()}</Text>
        </View>
        <StatusBadge bg={sc.bg} text={sc.text} label={sc.label} />
      </View>
    </View>
  );
}

function EquipmentCard({ equipment }: { equipment: Equipment }) {
  const sc = statusColors[equipment.status];
  return (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <View style={styles.resourceTextBlock}>
          <Text style={styles.resourceName}>{equipment.name}</Text>
          <Text style={styles.resourceMeta}>{equipment.type} - {equipment.location}</Text>
        </View>
        <StatusBadge bg={sc.bg} text={sc.text} label={sc.label} />
      </View>
    </View>
  );
}

function StatusBadge({ bg, text, label }: { bg: string; text: string; label: string }) {
  return (
    <View style={[styles.statusBadge, { backgroundColor: bg }]}>
      <Text style={[styles.statusText, { color: text }]}>{label}</Text>
    </View>
  );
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
  summaryRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  summaryCard: {
    flex: 1,
    backgroundColor: glassSurface.tint,
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  summaryValue: { ...typography.displayMedium },
  summaryTotal: { ...typography.bodySmall, color: colors.textTertiary },
  summaryLabel: { ...typography.tiny, color: colors.textSecondary, marginTop: spacing.xs },
  progressTrack: {
    width: '100%',
    height: 5,
    backgroundColor: colors.borderLight,
    borderRadius: radii.full,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radii.full },
  recommendationCard: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  card: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  cardTitle: { ...typography.headingMedium, color: colors.textPrimary, marginBottom: spacing.xs },
  cardBody: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
  recommendationName: { ...typography.headingLarge, color: colors.textPrimary, marginTop: spacing.sm },
  assignmentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.lg },
  assignmentCard: {
    width: '47%',
    backgroundColor: glassSurface.tintLight,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
  },
  assignmentUrgent: { backgroundColor: colors.dangerBg, borderColor: colors.dangerLight },
  assignmentLabel: { ...typography.tiny, color: colors.textSecondary, textTransform: 'uppercase' },
  assignmentValue: { ...typography.headingSmall, color: colors.textPrimary, marginTop: spacing.xs },
  assignmentValueUrgent: { color: colors.danger },
  occupancyRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  occupancyLabel: { ...typography.bodySmall, color: colors.textSecondary, width: 84 },
  occupancyTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: spacing.md,
  },
  occupancyFill: { height: '100%', borderRadius: 4 },
  occupancyPct: { ...typography.caption, fontWeight: '800', width: 42, textAlign: 'right' },
  transferAlert: {
    backgroundColor: colors.warningBg,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  transferTitle: { ...typography.headingSmall, color: colors.warning },
  transferBody: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
  tabRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    alignItems: 'center',
    backgroundColor: glassSurface.tint,
  },
  tabActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  tabText: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  tabTextActive: { color: colors.primary, fontWeight: '800' },
  resourceCard: {
    backgroundColor: glassSurface.tint,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  resourceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md },
  resourceTextBlock: { flex: 1 },
  resourceName: { ...typography.headingSmall, color: colors.textPrimary },
  resourceMeta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radii.full },
  statusText: { ...typography.caption, fontWeight: '800' },
});
