import {
  Easing,
  type WithSpringConfig,
  type WithTimingConfig,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

/**
 * Motion tokens. Two durations, one curve, one spring — the same discipline as colour: a
 * component that moves differently has to have a reason, and the reason is written here.
 *
 * `short` is for feedback (a press, a chip, a mark appearing). `medium` is for a change of place
 * (a row collapsing, a bar filling, a sheet arriving). Nothing in the app takes longer: the athlete
 * is between sets, and a slow animation is a wait.
 */
export const DURATION = { short: 180, medium: 320 } as const;

/** Ease out: fast start, soft landing. Things arrive, they do not glide in from nowhere. */
export const EASE = Easing.out(Easing.cubic);

export const TIMING_SHORT: WithTimingConfig = { duration: DURATION.short, easing: EASE };
export const TIMING_MEDIUM: WithTimingConfig = { duration: DURATION.medium, easing: EASE };

/** A firm spring for touch feedback — settles in about the short duration, no bounce to speak of. */
export const SPRING_PRESS: WithSpringConfig = { damping: 20, stiffness: 320, mass: 0.8 };

/** A softer spring for things that slide into place (dock, sheet). One small overshoot at most. */
export const SPRING_ARRIVE: WithSpringConfig = { damping: 22, stiffness: 200, mass: 1 };

export const toShort = (v: number) => withTiming(v, TIMING_SHORT);
export const toMedium = (v: number) => withTiming(v, TIMING_MEDIUM);
export const pressTo = (v: number) => withSpring(v, SPRING_PRESS);

/** How far a pressed control shrinks. Enough to be felt, not enough to be watched. */
export const PRESS_SCALE = 0.97;
