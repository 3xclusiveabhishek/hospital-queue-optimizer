import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../../theme';

const icons: Record<string, string> = {
  Overview: '⌂',
  Queue: '☰',
  Triage: '✚',
  Resources: '⊞',
  Analytics: '◫',
};

interface TabBarIconProps {
  name: string;
  focused: boolean;
}

export function TabBarIcon({ name, focused }: TabBarIconProps) {
  return (
    <View style={[styles.wrap, focused && styles.wrapFocused]}>
      <Text style={[styles.icon, focused && styles.iconFocused]}>
        {icons[name] ?? '•'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  wrapFocused: {
    backgroundColor: colors.primaryLight,
  },
  icon: {
    fontSize: 16,
    color: colors.textTertiary,
    fontWeight: '400',
  },
  iconFocused: {
    color: colors.primary,
    fontWeight: '600',
  },
});
