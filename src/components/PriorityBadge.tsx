import { StyleSheet, Text, View } from 'react-native';
import { QueuePriority } from '../types/domain';
import { priorityColors, spacing, radii, typography, glassElevation, glassSurface } from '../theme';

interface PriorityBadgeProps {
  priority: QueuePriority;
  size?: 'sm' | 'md';
}

export function PriorityBadge({ priority, size = 'md' }: PriorityBadgeProps) {
  const pc = priorityColors[priority];
  const isSmall = size === 'sm';
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: pc.bg, borderColor: pc.text },
        isSmall && styles.badgeSmall,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: pc.text },
          isSmall && styles.textSmall,
        ]}
      >
        {pc.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignSelf: 'flex-start',
    borderWidth: 1,
    ...glassElevation.sm,
  },
  badgeSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  text: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.4,
  },
  textSmall: {
    fontSize: 11,
    letterSpacing: 0.3,
  },
});
