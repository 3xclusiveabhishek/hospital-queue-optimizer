import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, StyleSheet } from 'react-native';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { OverviewScreen } from '../screens/OverviewScreen';
import { QueueScreen } from '../screens/QueueScreen';
import { ResourcesScreen } from '../screens/ResourcesScreen';
import { TriageScreen } from '../screens/TriageScreen';
import { colors, typography, spacing } from '../theme';
import { useAuthStore } from '../store/authStore';
import { UserRole } from '../types/domain';

export type RootTabParamList = {
  Overview: undefined;
  Queue: undefined;
  Triage: undefined;
  Resources: undefined;
  Analytics: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

/**
 * Define which tabs each role can see.
 * All roles see Overview and Queue.
 */
const roleTabs: Record<UserRole, (keyof RootTabParamList)[]> = {
  patient: ['Overview', 'Queue'],
  nurse: ['Overview', 'Queue', 'Triage', 'Resources'],
  doctor: ['Overview', 'Queue', 'Triage', 'Resources'],
  admin: ['Overview', 'Queue', 'Triage', 'Resources', 'Analytics'],
};

const tabIcons: Record<keyof RootTabParamList, { active: string; inactive: string }> = {
  Overview: { active: '🏠', inactive: '🏠' },
  Queue: { active: '📋', inactive: '📋' },
  Triage: { active: '🩺', inactive: '🩺' },
  Resources: { active: '🏥', inactive: '🏥' },
  Analytics: { active: '📊', inactive: '📊' },
};

const tabLabels: Record<keyof RootTabParamList, string> = {
  Overview: 'Home',
  Queue: 'Queue',
  Triage: 'Triage',
  Resources: 'Resources',
  Analytics: 'Analytics',
};

const allScreens: Record<keyof RootTabParamList, React.ComponentType<any>> = {
  Overview: OverviewScreen,
  Queue: QueueScreen,
  Triage: TriageScreen,
  Resources: ResourcesScreen,
  Analytics: AnalyticsScreen,
};

export function AppNavigator() {
  const role = useAuthStore((s) => s.user?.role ?? 'patient');
  const visibleTabs = roleTabs[role];

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: colors.borderLight,
        },
        headerTitleStyle: {
          ...typography.headingMedium,
          color: colors.textPrimary,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderLight,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 6,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          ...typography.tiny,
          marginTop: -2,
        },
      }}
    >
      {visibleTabs.map((tabName) => (
        <Tab.Screen
          key={tabName}
          name={tabName}
          component={allScreens[tabName]}
          options={{
            title: tabLabels[tabName],
            tabBarIcon: ({ focused }) => (
              <Text style={styles.tabIcon}>
                {focused ? tabIcons[tabName].active : tabIcons[tabName].inactive}
              </Text>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 20,
  },
});
