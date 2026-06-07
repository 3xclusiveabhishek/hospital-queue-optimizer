import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, StyleSheet } from 'react-native';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { OverviewScreen } from '../screens/OverviewScreen';
import { QueueScreen } from '../screens/QueueScreen';
import { ResourcesScreen } from '../screens/ResourcesScreen';
import { TriageScreen } from '../screens/TriageScreen';
import { TabBarIcon } from '../components/ui';
import { colors, typography, glassElevation, glassBorder, glassSurface } from '../theme';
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

const roleTabs: Record<UserRole, (keyof RootTabParamList)[]> = {
  patient: ['Overview', 'Queue'],
  nurse: ['Overview', 'Queue', 'Triage', 'Resources'],
  doctor: ['Overview', 'Queue', 'Triage', 'Resources'],
  admin: ['Overview', 'Queue', 'Triage', 'Resources', 'Analytics'],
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
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused }) => <TabBarIcon name={route.name} focused={focused} />,
      })}
    >
      {visibleTabs.map((tabName) => (
        <Tab.Screen
          key={tabName}
          name={tabName}
          component={allScreens[tabName]}
          options={{ title: tabLabels[tabName] }}
        />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: glassSurface.tint,
    borderTopColor: glassBorder.colorLight,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
    ...glassElevation.sm,
  },
  tabLabel: {
    ...typography.tiny,
    fontWeight: '500',
    marginTop: 2,
  },
});
