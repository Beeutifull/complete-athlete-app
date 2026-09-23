import { Icon, type IconName, Press, Text } from '@complete-athlete/ui';
import { useQueryClient } from '@tanstack/react-query';
import { type Tabs, useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { keys } from '../api/queries';
import { useSession } from '../auth/session';
import { haptic } from '../lib/haptics';

/**
 * The kit's tab bar: three tabs and a raised orange button in the middle. The button is the
 * safety escape — „Boli me" — reachable from every tab, not only inside a session (document 09).
 * It opens today's workout's pain report; without a workout today it opens Danas, which says why.
 */
const ICONS: Record<string, IconName> = { index: 'today', progress: 'progress', me: 'me' };

/** The props expo-router hands its `tabBar`; taken from Tabs so no second copy of the navigator's types is needed. */
type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export function TabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { athleteId } = useSession();

  const today = queryClient.getQueryData<{ workout: { id: string } | null }>(
    keys.today(athleteId ?? ''),
  );
  const workoutId = today?.workout?.id;

  const tabs = state.routes.map((route, index) => {
    const { options } = descriptors[route.key] ?? {};
    const label = typeof options?.title === 'string' ? options.title : route.name;
    const focused = state.index === index;
    return (
      <Press
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        onPress={() => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        }}
        className="flex-1 items-center gap-1 pt-2.5 active:opacity-70"
      >
        <Icon
          name={ICONS[route.name] ?? 'pending'}
          size={24}
          color={focused ? '#F97316' : '#81858D'}
        />
        <Text variant="caption" style={{ color: focused ? '#F97316' : '#81858D' }}>
          {label}
        </Text>
      </Press>
    );
  });

  return (
    <View
      className="flex-row items-start border-line border-t bg-surface px-7"
      style={{ paddingBottom: insets.bottom, minHeight: 56 + insets.bottom }}
    >
      {tabs[0]}
      <Press
        accessibilityRole="button"
        accessibilityLabel="Boli me"
        onPress={() => {
          void haptic.tap();
          if (workoutId) router.push(`/bol/${workoutId}`);
          else navigation.navigate('index');
        }}
        className="mx-2 h-14 w-14 items-center justify-center rounded-control bg-accent"
        style={{ marginTop: -14 }}
      >
        <Icon name="plus" size={24} color="#FFFFFF" strokeWidth={2.5} />
      </Press>
      {tabs.slice(1)}
    </View>
  );
}
