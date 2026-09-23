import { Icon } from '@complete-athlete/ui';
import { Tabs } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useTranslation } from 'react-i18next';
import { TabBar } from '../../src/navigation/tab-bar';

/**
 * Three tabs, because the app is opened for one thing. The kit this design comes from navigates
 * with a back button and has no tab bar at all, so this one is built from its own tokens:
 * gray 90 surface, orange 50 for the tab you are on, gray 50 for the ones you are not.
 *
 * Everything that is a **mode** — a session, an assessment, signing in — sits outside these tabs
 * and takes the whole screen, because in a mode there is only one task.
 */
export default function TabsLayout() {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const dark = colorScheme === 'dark';

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F97316', // orange 50
        tabBarInactiveTintColor: dark ? '#81858D' : '#9EA0A5', // gray 50 / 40
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.today'),
          tabBarIcon: ({ color, size }) => <Icon name="today" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: t('nav.progress'),
          tabBarIcon: ({ color, size }) => <Icon name="progress" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="me"
        options={{
          title: t('nav.me'),
          tabBarIcon: ({ color, size }) => <Icon name="me" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
