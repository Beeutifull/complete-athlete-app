import { Pressable, View } from 'react-native';
import { Text } from './text';

/**
 * A choice among a few, shown all at once: kg or lbs, 1–5 on a check-in, RPE 6–9, the range on a
 * chart. The kit fills the chosen segment with **blue**, not orange, and that distinction is the
 * whole point — blue is the value you picked, orange is the thing that happens when you press.
 */
export interface SegmentedProps<T extends string | number> {
  options: readonly { value: T; label: string }[];
  value: T | undefined;
  onChange: (value: T) => void;
  /** Big targets for gloved, chalky hands mid-set. */
  size?: 'md' | 'lg';
  accessibilityLabel?: string;
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  size = 'md',
  accessibilityLabel,
}: SegmentedProps<T>) {
  const h = size === 'lg' ? 'h-control' : 'h-12';
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      className={`${h} flex-row gap-1 rounded-control bg-surface p-1`}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.value)}
            className={`flex-1 items-center justify-center rounded-sm ${
              on ? 'bg-info' : 'active:opacity-70'
            }`}
          >
            <Text
              variant={size === 'lg' ? 'body' : 'bodySm'}
              tabular
              className={on ? 'font-bold' : 'font-semibold text-muted'}
              // The variant already names a colour; a second colour class is resolved by stylesheet
              // order, not by ours, and the label vanished into the blue. A style always wins.
              style={on ? { color: '#FFFFFF' } : undefined}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
