import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';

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
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F97316', // orange 50
        tabBarInactiveTintColor: dark ? '#81858D' : '#9EA0A5', // gray 50 / 40
        tabBarStyle: {
          backgroundColor: dark ? '#24262B' : '#FFFFFF', // gray 90 / white
          borderTopColor: dark ? '#393C43' : '#D7D8D9', // gray 80 / 20
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'WorkSans_500Medium',
          fontSize: 11,
          letterSpacing: 0.3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.today'),
          tabBarIcon: ({ color, size }) => <Feather name="target" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: t('nav.progress'),
          tabBarIcon: ({ color, size }) => <Feather name="trending-up" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="me"
        options={{
          title: t('nav.me'),
          tabBarIcon: ({ color, size }) => <Feather name="user" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
