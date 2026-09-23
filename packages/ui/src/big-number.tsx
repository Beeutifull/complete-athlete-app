import { Pressable, View } from 'react-native';
import { Icon } from './icon';
import { Text } from './text';

/**
 * One measurement, as big as the screen allows, with a minus and a plus under it. The kit's way
 * of asking for a number in a gym: the readout is the only thing on the screen, the buttons are
 * thumb-sized, and the hint under the number says the step and what the number is for.
 *
 * The component formats nothing: it shows the string it is given, so „82,4" and „9" arrive
 * already in the app's locale. Stepping is the caller's — it knows whether 0,1 or 2,5 is right.
 */
export interface BigNumberProps {
  value: string;
  unit?: string;
  hint?: string;
  onMinus?: () => void;
  onPlus?: () => void;
  disabled?: boolean;
}

export function BigNumber({ value, unit, hint, onMinus, onPlus, disabled }: BigNumberProps) {
  return (
    <View className="items-center gap-4">
      <View className="flex-row items-baseline gap-2">
        <Text variant="readout" tabular>
          {value}
        </Text>
        {unit ? (
          <Text variant="heading" className="text-muted">
            {unit}
          </Text>
        ) : null}
      </View>
      {hint ? (
        <Text variant="bodySm" className="text-center">
          {hint}
        </Text>
      ) : null}
      {onMinus || onPlus ? (
        <View className="flex-row gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="−"
            disabled={disabled || !onMinus}
            onPress={onMinus}
            className={`h-12 w-16 items-center justify-center rounded-control bg-raised ${
              disabled ? 'opacity-40' : 'active:opacity-80'
            }`}
          >
            <Icon name="minus" size={22} color="#F3F3F4" strokeWidth={2.5} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="+"
            disabled={disabled || !onPlus}
            onPress={onPlus}
            className={`h-12 w-16 items-center justify-center rounded-control bg-accent ${
              disabled ? 'opacity-40' : 'active:opacity-80'
            }`}
          >
            <Icon name="plus" size={22} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
