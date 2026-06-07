import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, Text, View, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthNavigator } from './src/navigation/AuthNavigator';
import { useAuthStore } from './src/store/authStore';
import { colors, typography, spacing, glassElevation, glassBorder, glassSurface } from './src/theme';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: glassBorder.color,
    primary: colors.primary,
  },
};

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, []);

  if (isLoading) {
    return (
      <View style={[styles.splash, glassElevation.xl]}>
        <View style={[styles.splashGlass, glassElevation.lg, { borderColor: glassBorder.colorFocus }]} />
        <Text style={styles.splashMark}>+</Text>
        <Text style={styles.splashTitle}>Hospital Smart Queue</Text>
        <ActivityIndicator size="small" color={colors.primary} style={styles.loader} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="light" />
        {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashGlass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: glassSurface.tintLight,
    borderWidth: glassBorder.base,
  },
  splashMark: {
    fontSize: 36,
    fontWeight: '300',
    color: colors.primary,
    marginBottom: spacing.md,
  },
  splashTitle: {
    ...typography.headingLarge,
    color: colors.textPrimary,
  },
  loader: {
    marginTop: spacing['2xl'],
  },
});
