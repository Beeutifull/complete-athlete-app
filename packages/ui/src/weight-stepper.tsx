import { Pressable, View } from 'react-native';
import { formatKg, incrementFor, type StepMode } from './format';
import { Icon } from './icon';
import { useLabels } from './labels';
import { Text } from './text';

/**
 * Weight, moved from what the plan asked for. Not a slider and not a keypad: the plan already put
 * the right number there, so the only job is nudging it by what the equipment can actually make —
 * 2,5 kg on a barbell, a pin on a machine, a pair of dumbbells.
 *
 * Holding a step is deliberately not implemented. A session moves a weight by one or two steps; a
 * long press that runs away is how you end up logging 120 kg on a squat you did at 82,5.
 */
export interface WeightStepperProps {
  value: number;
  onChange: (kg: number) => void;
  /** What the plan asked for; shown when the athlete has moved away from it. */
  planned?: number;
  mode?: StepMode;
  /** Programmed step for `kg` mode; the equipment minimum is used when absent. */
  stepKg?: number;
  /** Carries and dumbbells are read per hand (document 06 §2). */
  perHand?: boolean;
  disabled?: boolean;
}

export function WeightStepper({
  value,
  onChange,
  planned,
  mode = 'kg',
  stepKg,
  perHand,
  disabled,
}: WeightStepperProps) {
  const L = useLabels();
  const step = incrementFor(mode, stepKg);
  const moved = planned !== undefined && Math.abs(planned - value) > 0.001;

  if (step === null) {
    return (
      <View className="h-control items-center justify-center rounded-control bg-surface px-4">
        <Text variant="body" className="text-muted">
          {L.bodyweight}
        </Text>
      </View>
    );
  }

  const nudge = (dir: 1 | -1) => {
    const next = Math.max(0, Number((value + dir * step).toFixed(2)));
    onChange(next);
  };

  return (
    <View className="gap-1">
      <View className="h-control flex-row items-center rounded-control bg-surface">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Smanji za ${formatKg(step)} kilograma`}
          disabled={disabled || value <= 0}
          onPress={() => nudge(-1)}
          className={`h-full w-14 items-center justify-center ${
            disabled || value <= 0 ? 'opacity-30' : 'active:opacity-60'
          }`}
        >
          <Icon name="minus" size={22} color="#F3F3F4" />
        </Pressable>

        <View className="flex-1 flex-row items-baseline justify-center gap-1">
          <Text variant="heading" tabular>
            {formatKg(value)}
          </Text>
          <Text variant="bodySm">kg</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Povećaj za ${formatKg(step)} kilograma`}
          disabled={disabled}
          onPress={() => nudge(1)}
          className={`h-full w-14 items-center justify-center ${
            disabled ? 'opacity-30' : 'active:opacity-60'
          }`}
        >
          <Icon name="plus" size={22} color="#F3F3F4" />
        </Pressable>
      </View>

      <View className="flex-row justify-center gap-2">
        <Text variant="caption" className="normal-case">
          {`${L.step} ${formatKg(step)} kg`}
          {perHand ? ` · ${L.perHand}` : ''}
        </Text>
        {moved ? (
          <Text variant="caption" className="normal-case text-accent">
            {`${L.plan}: ${formatKg(planned)} kg`}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
