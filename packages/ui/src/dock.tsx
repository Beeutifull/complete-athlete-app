import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { Icon, type IconName } from './icon';
import { SPRING_ARRIVE } from './motion';
import { ProgressRing } from './ring';
import { Text } from './text';

/**
 * The card that sits at the bottom of the screen and holds the next action.
 *
 * In the reference this is what makes the exercise screen work: the photograph fills everything,
 * and one light card floats at the bottom saying what comes next and how to start it. The athlete
 * never hunts for the button, because it is in the same place on every screen of the session and
 * inside the thumb's reach on a phone held one-handed.
 *
 * It is **light in both themes**, deliberately. On top of a dark photograph a dark card disappears;
 * the whole point of the dock is that it is the one thing your eye finds without looking. That is
 * also why it is the only place in the app that inverts the text colour.
 */
export interface BottomDockProps {
  /** Small line above the title: „Sledeće", „Odmor", „Serija 2 od 3". */
  eyebrow?: string;
  title: string;
  /** Facts under the title: „25 ponavljanja · 2 min". */
  meta?: string;
  /** A countdown or a count on the left, in place of an icon tile. */
  ring?: { value: number; label: string };
  /** An icon tile on the left when there is no ring. */
  icon?: IconName;
  /** The round action on the right. */
  action?: { icon: IconName; label: string; onPress: () => void };
  /** Anything else — a second line, a chip row. */
  children?: ReactNode;
  /** Bottom padding for the home indicator; the screen passes its safe-area inset. */
  insetBottom?: number;
}

export function BottomDock({
  eyebrow,
  title,
  meta,
  ring,
  icon,
  action,
  children,
  insetBottom = 0,
}: BottomDockProps) {
  return (
    <Animated.View
      entering={SlideInDown.springify()
        .damping(SPRING_ARRIVE.damping ?? 22)
        .stiffness(SPRING_ARRIVE.stiffness ?? 200)}
      className="mx-gutter rounded-xl bg-white p-3"
      style={{
        marginBottom: insetBottom + 12,
        // A shadow, not a border: the dock floats over a photograph whose colour is unknown, and a
        // border would read as a hairline on some of them and vanish on others.
        shadowColor: '#000000',
        shadowOpacity: 0.3,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 12,
      }}
    >
      <View className="flex-row items-center gap-3">
        {ring ? (
          <ProgressRing value={ring.value} label={ring.label} size={52} color="#111214" />
        ) : icon ? (
          <View className="h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <Icon name={icon} size={22} color="#FFFFFF" />
          </View>
        ) : null}

        <View className="flex-1 gap-0.5">
          {eyebrow ? (
            <Text variant="caption" style={{ color: '#676C75' }}>
              {eyebrow}
            </Text>
          ) : null}
          <Text variant="subheading" style={{ color: '#111214' }}>
            {title}
          </Text>
          {meta ? (
            <Text variant="bodySm" tabular style={{ color: '#676C75' }}>
              {meta}
            </Text>
          ) : null}
        </View>

        {action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            className="h-14 w-14 items-center justify-center rounded-control bg-accent active:opacity-80"
          >
            <Icon name={action.icon} size={26} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>

      {children ? <View className="mt-3">{children}</View> : null}
    </Animated.View>
  );
}
