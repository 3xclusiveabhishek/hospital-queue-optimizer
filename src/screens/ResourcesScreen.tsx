import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing, radii, elevation } from '../theme';
import { useResourceStore } from '../store/resourceStore';
import { Bed, Doctor, Equipment, ResourceStatus } from '../types/domain';

type TabKey = 'doctors' | 'beds' | 'equipment';

const statusColors: Record<ResourceStatus, { bg: string; text: string; label: string }> = {
  available: { bg: colors.successBg, text: colors.success, label: 'Available' },
  occupied: { bg: colors.dangerBg, text: colors.danger, label: 'Occupied' },
  maintenance: { bg: colors.warningBg, text: colors.warning, label: 'Maintenance' },
  reserved: { bg: colors.infoBg, text: colors.info, label: 'Reserved' },
};

export function ResourcesScreen() {
  const { doctors, beds, equipment, snapshot, loadResources } = useResourceStore();
  const [activeTab, setActiveTab] = useState<TabKey>('doctors');

  useEffect(() => {
    loadResources();
  }, []);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Resource Allocation</Text>
      <Text style={styles.subtitle}>
        Real-time availability of doctors, beds, and equipment
      </Text>

      {/* ── Summary Cards ── */}
      <View style={styles.summaryRow}>
        <SummaryCard
          icon="🩺"
          title="Doctors"
          available={snapshot.availableDoctors}
          total={snapshot.totalDoctors}
          accentColor={colors.success}
        />
        <SummaryCard
          icon="🛏"
          title="Beds"
          available={snapshot.availableBeds}
          total={snapshot.totalBeds}
          accentColor={colors.primary}
        />
        <SummaryCard
          icon="💨"
          title="Ventilators"
          available={snapshot.availableVentilators}
          total={snapshot.totalVentilators}
          accentColor={colors.warning}
        />
      </View>

      {/* ── Occupancy Bars ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ward Occupancy</Text>
        <OccupancyBar label="ICU" percentage={snapshot.icuOccupancy} />
        <OccupancyBar label="Emergency" percentage={snapshot.emergencyOccupancy} />
        <OccupancyBar
          label="Overall"
          percentage={
            snapshot.totalBeds > 0
              ? Math.round(
                  ((snapshot.totalBeds - snapshot.availableBeds) / snapshot.totalBeds) * 100
                )
              : 0
          }
        />
      </View>

      {/* ── Tab Selector ── */}
      <View style={styles.tabRow}>
        {([
          { key: 'doctors' as TabKey, label: '🩺 Doctors', count: doctors.length },
          { key: 'beds' as TabKey, label: '🛏 Beds', count: beds.length },
          { key: 'equipment' as TabKey, label: '⚙️ Equipment', count: equipment.length },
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
              {tab.label} ({tab.count})
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ── Resource List ── */}
      {activeTab === 'doctors' &&
        doctors.map((doc) => <DoctorCard key={doc.id} doctor={doc} />)}
      {activeTab === 'beds' &&
        beds.map((bed) => <BedCard key={bed.id} bed={bed} />)}
      {activeTab === 'equipment' &&
        equipment.map((eq) => <EquipmentCard key={eq.id} equipment={eq} />)}

      <View style={{ height: spacing['5xl'] }} />
    </ScrollView>
  );
}

function SummaryCard({
  icon,
  title,
  available,
  total,
  accentColor,
}: {
  icon: string;
  title: string;
  available: number;
  total: number;
  accentColor: string;
}) {
  const pct = total > 0 ? Math.round((available / total) * 100) : 0;
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryIcon}>{icon}</Text>
      <Text style={[styles.summaryValue, { color: accentColor }]}>
        {available}
      </Text>
      <Text style={styles.summaryTotal}>/ {total}</Text>
      <Text style={styles.summaryLabel}>{title}</Text>
    </View>
  );
}

function OccupancyBar({ label, percentage }: { label: string; percentage: number }) {
  const barColor =
    percentage >= 85 ? colors.danger : percentage >= 60 ? colors.warning : colors.success;

  return (
    <View style={styles.occupancyRow}>
      <Text style={styles.occupancyLabel}>{label}</Text>
      <View style={styles.occupancyTrack}>
        <View
          style={[
            styles.occupancyFill,
            { width: `${Math.min(percentage, 100)}%`, backgroundColor: barColor },
          ]}
        />
      </View>
      <Text style={[styles.occupancyPct, { color: barColor }]}>
        {percentage}%
      </Text>
    </View>
  );
}

function DoctorCard({ doctor }: { doctor: Doctor }) {
  const sc = statusColors[doctor.status];
  return (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <View>
          <Text style={styles.resourceName}>{doctor.name}</Text>
          <Text style={styles.resourceMeta}>{doctor.specialization}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusText, { color: sc.text }]}>{sc.label}</Text>
        </View>
      </View>
      <View style={styles.resourceDetails}>
        <Text style={styles.detailText}>Active: {doctor.activeTickets} patients</Text>
      </View>
    </View>
  );
}

function BedCard({ bed }: { bed: Bed }) {
  const sc = statusColors[bed.status];
  return (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <View>
          <Text style={styles.resourceName}>
            Bed {bed.bedNumber}
          </Text>
          <Text style={styles.resourceMeta}>
            {bed.ward} · {bed.type.toUpperCase()}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusText, { color: sc.text }]}>{sc.label}</Text>
        </View>
      </View>
    </View>
  );
}

function EquipmentCard({ equipment }: { equipment: Equipment }) {
  const sc = statusColors[equipment.status];
  return (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <View>
          <Text style={styles.resourceName}>{equipment.name}</Text>
          <Text style={styles.resourceMeta}>
            {equipment.type} · {equipment.location}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusText, { color: sc.text }]}>{sc.label}</Text>
        </View>
      </View>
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
  // Summary
  summaryRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: 'center',
    ...elevation.sm,
  },
  summaryIcon: { fontSize: 24, marginBottom: spacing.xs },
  summaryValue: { ...typography.displayMedium },
  summaryTotal: { ...typography.bodySmall, color: colors.textTertiary, marginTop: -2 },
  summaryLabel: { ...typography.tiny, color: colors.textSecondary, marginTop: spacing.xs },
  // Card
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...elevation.sm,
  },
  cardTitle: { ...typography.headingMedium, color: colors.textPrimary, marginBottom: spacing.lg },
  // Occupancy
  occupancyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  occupancyLabel: { ...typography.bodySmall, color: colors.textSecondary, width: 80 },
  occupancyTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: spacing.md,
  },
  occupancyFill: { height: '100%', borderRadius: 4 },
  occupancyPct: { ...typography.caption, fontWeight: '700', width: 40, textAlign: 'right' },
  // Tabs
  tabRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tabActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  tabText: { ...typography.caption, color: colors.textSecondary },
  tabTextActive: { color: colors.primary, fontWeight: '700' },
  // Resource cards
  resourceCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    ...elevation.sm,
  },
  resourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  resourceName: { ...typography.headingSmall, color: colors.textPrimary },
  resourceMeta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  statusText: { ...typography.caption, fontWeight: '700' },
  resourceDetails: { marginTop: spacing.sm },
  detailText: { ...typography.bodySmall, color: colors.textSecondary },
});
