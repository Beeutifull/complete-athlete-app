import { Pressable, View } from 'react-native';
import { formatRpe } from './format';
import { useLabels } from './labels';
import { Text } from './text';

/**
 * How hard the set was. RPE runs 6–10 in halves, which is nine values — too many to put in one row
 * of targets a chalky thumb can hit. So: five whole numbers, plus a half switch that turns 8 into
 * 8,5. Six targets instead of nine, and the half is where the athlete already thinks it is.
 *
 * The **target range from the plan is marked**, not enforced. RPE is a report, not a goal: the
 * screen says what was asked for and records what happened.
 */
export interface RpePickerProps {
  value: number | undefined;
  onChange: (rpe: number) => void;
  /** What the slot asked for, e.g. 7–8. Marked, never enforced. */
  target?: { min?: number | undefined; max?: number | undefined };
  disabled?: boolean;
}

const WHOLE = [6, 7, 8, 9, 10] as const;

export function RpePicker({ value, onChange, target, disabled }: RpePickerProps) {
  const L = useLabels();
  const whole = value === undefined ? undefined : Math.floor(value);
  const half = value !== undefined && !Number.isInteger(value);

  const inTarget = (n: number) =>
    target !== undefined &&
    (target.min === undefined || n >= Math.floor(target.min)) &&
    (target.max === undefined || n <= Math.ceil(target.max));

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <View className="h-control flex-1 flex-row gap-1 rounded-control bg-surface p-1">
          {WHOLE.map((n) => {
            const on = whole === n;
            return (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityState={{ selected: on, disabled: !!disabled }}
                accessibilityLabel={`RPE ${n}`}
                disabled={disabled}
                onPress={() => onChange(half ? n + 0.5 : n)}
                className={`flex-1 items-center justify-center rounded-sm ${
                  on ? 'bg-info' : inTarget(n) ? 'bg-raised' : 'active:opacity-70'
                }`}
              >
                <Text
                  variant="body"
                  tabular
                  className={on ? 'font-bold text-accent-fg' : 'font-semibold text-muted'}
                >
                  {String(n)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: half, disabled: disabled || value === undefined }}
          accessibilityLabel={L.halfStep}
          disabled={disabled || value === undefined}
          onPress={() => whole !== undefined && onChange(half ? whole : whole + 0.5)}
          className={`h-control w-14 items-center justify-center rounded-control ${
            half ? 'bg-info' : 'bg-surface'
          } ${disabled || value === undefined ? 'opacity-30' : 'active:opacity-80'}`}
        >
          <Text
            variant="body"
            className={half ? 'font-bold text-accent-fg' : 'font-semibold text-muted'}
          >
            ,5
          </Text>
        </Pressable>
      </View>

      {target?.min !== undefined || target?.max !== undefined ? (
        <Text variant="caption" className="normal-case">
          {`${L.rpeTarget}: RPE ${target.min !== undefined ? formatRpe(target.min) : ''}${
            target.min !== undefined && target.max !== undefined ? '–' : ''
          }${target.max !== undefined ? formatRpe(target.max) : ''}`}
        </Text>
      ) : null}
    </View>
  );
}
