import { forwardRef } from 'react';
import { Pressable, type PressableProps, type View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { PRESS_SCALE, pressTo } from './motion';

/**
 * A Pressable that answers the finger: it shrinks to 97 % while pressed and springs back on
 * release. Every tappable control in the system goes through here so the answer is the same
 * everywhere — a button, a tile, a chip and a row all say "got it" the same way.
 *
 * The scale runs on the UI thread, so it never waits on a busy JavaScript thread mid-set.
 */
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressProps extends PressableProps {
  /** Turn the scale off for controls that already move (a slider thumb, a stepper button). */
  still?: boolean;
}

export const Press = forwardRef<View, PressProps>(function Press(
  { still, onPressIn, onPressOut, style, disabled, ...rest },
  ref,
) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      ref={ref}
      disabled={disabled}
      onPressIn={(e) => {
        if (!still && !disabled) scale.value = pressTo(PRESS_SCALE);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = pressTo(1);
        onPressOut?.(e);
      }}
      style={[animated, typeof style === 'function' ? undefined : style]}
      {...rest}
    />
  );
});
