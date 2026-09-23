import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useLabels } from './labels';
import { toMedium } from './motion';
import { Text } from './text';

/**
 * How far through something you are: the nine steps of an assessment, the sets of a session, the
 * aerobic minutes of a week. Orange, because progress is the same family as action.
 */
export interface ProgressBarProps {
  /** 0–1. Anything outside is clamped rather than drawn off the end. */
  value: number;
  /** Shows "4 / 9" on the right. */
  count?: { done: number; total: number };
  label?: string;
}

export function ProgressBar({ value, count, label }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  // The fill moves to its new width instead of jumping: a set logged is seen, not just counted.
  const width = useSharedValue(pct);
  useEffect(() => {
    width.value = toMedium(pct);
  }, [pct, width]);
  const fill = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  return (
    <View className="gap-2">
      {label || count ? (
        <View className="flex-row items-baseline justify-between">
          {label ? <Text variant="caption">{label}</Text> : <View />}
          {count ? (
            <Text variant="caption" tabular>
              {`${count.done} / ${count.total}`}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ now: Math.round(pct), min: 0, max: 100 }}
        className="h-2 w-full overflow-hidden rounded-pill bg-surface"
      >
        <Animated.View className="h-full rounded-pill bg-accent" style={fill} />
      </View>
    </View>
  );
}

/** The step counter the kit puts in the top bar: „4 od 9". Blue, because it is a position, not an action. */
export function StepChip({ step, total }: { step: number; total: number }) {
  const L = useLabels();
  return (
    <View className="rounded-sm bg-info-soft px-3 py-1.5">
      <Text variant="label" tabular className="text-info">
        {`${step} ${L.of} ${total}`}
      </Text>
    </View>
  );
}
