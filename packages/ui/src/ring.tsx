import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { toMedium } from './motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

import { Text } from './text';

/**
 * A circle that empties as time runs out, with something written in the middle.
 *
 * Why a ring rather than the bar we already have: the bar answers „how far through the session",
 * which is a question asked once. The ring answers „how long until the next set", which is asked
 * every few seconds from across the gym, and a shape that is obviously *draining* reads at that
 * distance in a way a thin line does not.
 *
 * It draws anticlockwise from twelve o'clock, because a countdown that fills up is read as
 * progress towards something rather than time being spent.
 */
export interface ProgressRingProps {
  /** 0–1. Anything outside is clamped rather than wrapped. */
  value: number;
  /** What is written inside: the seconds left, the count, the set number. */
  label?: string;
  /** Second, quieter line under the label. */
  sub?: string;
  size?: number;
  /** Ring thickness in points. */
  stroke?: number;
  /** Hex for the drawn arc. Defaults to the accent. */
  color?: string;
  /** Hex for the untravelled part. */
  track?: string;
}

export function ProgressRing({
  value,
  label,
  sub,
  size = 56,
  stroke = 5,
  color = '#F97316',
  track = 'rgba(129,133,141,0.28)',
}: ProgressRingProps) {
  const clamped = Math.min(1, Math.max(0, value));
  // The stroke is centred on the path, so the radius has to come in by half of it or the ring
  // is clipped by its own box on every side.
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  // The arc travels to its new length; a ring that jumps reads as a redraw, not as progress.
  const progress = useSharedValue(clamped);
  useEffect(() => {
    progress.value = toMedium(clamped);
  }, [clamped, progress]);
  const arc = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - progress.value) }));

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          animatedProps={arc}
          // Rotate so zero is at twelve o'clock rather than three.
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      {label ? (
        <Text
          // `heading` is already bold; a bold class next to `body` loses to stylesheet order.
          variant="heading"
          tabular
          style={{ fontSize: Math.round(size * 0.32), lineHeight: Math.round(size * 0.38) }}
        >
          {label}
        </Text>
      ) : null}
      {sub ? (
        <Text variant="caption" style={{ fontSize: Math.round(size * 0.17) }}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}
