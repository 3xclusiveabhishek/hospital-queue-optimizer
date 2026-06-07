import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, typography, layout, glassElevation, glassBorder, glassSurface } from '../../theme';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  size?: 'small' | 'medium' | 'large';
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  style,
  size = 'large',
}: AppButtonProps) {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'danger';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        size === 'small' && styles.small,
        size === 'medium' && styles.medium,
        size === 'large' && styles.large,
        isPrimary && styles.primary,
        isSecondary && styles.secondary,
        isDanger && styles.danger,
        variant === 'ghost' && styles.ghost,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator 
          color={isPrimary || isDanger ? colors.textOnPrimary : colors.primary} 
          size={size === 'small' ? 'small' : 'large'}
        />
      ) : (
        <Text
          style={[
            styles.label,
            size === 'small' && styles.labelSmall,
            size === 'medium' && styles.labelMedium,
            isPrimary && styles.labelPrimary,
            isSecondary && styles.labelSecondary,
            isDanger && styles.labelDanger,
            variant === 'ghost' && styles.labelGhost,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    fontWeight: '600',
    flexDirection: 'row',
  },
  small: {
    height: 36,
    paddingHorizontal: 16,
  },
  medium: {
    height: 44,
    paddingHorizontal: 20,
  },
  large: {
    ...layout.buttonLarge,
    height: 52,
    paddingHorizontal: 24,
  },
  primary: {
    backgroundColor: colors.primary,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.colorFocus,
    ...glassElevation.md,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: glassBorder.width,
    borderColor: glassBorder.color,
    ...glassElevation.sm,
  },
  danger: {
    backgroundColor: colors.danger,
    borderWidth: glassBorder.base,
    borderColor: 'rgba(239,68,68,0.3)',
    ...glassElevation.md,
  },
  ghost: {
    backgroundColor: glassSurface.tintLight,
    height: 44,
    borderWidth: glassBorder.base,
    borderColor: glassBorder.colorLight,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
    backgroundColor: glassSurface.tintHover,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  labelSmall: {
    ...typography.bodySmall,
    fontSize: 12,
  },
  labelMedium: {
    ...typography.bodySmall,
    fontSize: 14,
  },
  labelPrimary: {
    color: colors.textOnPrimary,
  },
  labelSecondary: {
    color: colors.textPrimary,
  },
  labelDanger: {
    color: colors.textOnPrimary,
  },
  labelGhost: {
    color: colors.primary,
    ...typography.bodyMedium,
    fontWeight: '600',
  },
});
