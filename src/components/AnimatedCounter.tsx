import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../theme';

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  style?: any;
  labelStyle?: any;
  label?: string;
  duration?: number;
}

export function AnimatedCounter({
  value,
  suffix = '',
  prefix = '',
  style,
  labelStyle,
  label,
  duration = 800,
}: AnimatedCounterProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [displayValue, setDisplayValue] = React.useState(0);

  useEffect(() => {
    animatedValue.setValue(0);
    const listener = animatedValue.addListener(({ value: v }) => {
      setDisplayValue(Math.round(v));
    });

    Animated.timing(animatedValue, {
      toValue: value,
      duration,
      useNativeDriver: false,
    }).start();

    return () => {
      animatedValue.removeListener(listener);
    };
  }, [value]);

  return (
    <View>
      <Text style={[styles.value, style]}>
        {prefix}{displayValue}{suffix}
      </Text>
      {label ? <Text style={[styles.label, labelStyle]}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  value: {
    ...typography.metric,
    color: colors.primary,
  },
  label: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
