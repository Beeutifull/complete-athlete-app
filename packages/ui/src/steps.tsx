import { View } from 'react-native';
import { Icon } from './icon';
import { Text } from './text';

/**
 * Where the athlete is in a flow with a few named stages: profile → assessment → plan → start.
 * A 24 pt dot per stage with a line between; done is a tick, current a dot, pending hollow. The
 * line before a dot takes the colour of the stage it leads into, so the orange reads as "how far".
 *
 * Not a progress bar: the stages have names and the athlete reads them. For 3 of 17 use StepChip.
 */
export type StepState = 'done' | 'current' | 'pending';

export interface StepsProps {
  items: readonly { label: string; state: StepState }[];
}

export function Steps({ items }: StepsProps) {
  return (
    <View className="flex-row">
      {items.map((it, i) => {
        const on = it.state !== 'pending';
        const before = i === 0 ? 'bg-transparent' : on ? 'bg-accent' : 'bg-raised';
        const after =
          i === items.length - 1
            ? 'bg-transparent'
            : items[i + 1]?.state !== 'pending'
              ? 'bg-accent'
              : 'bg-raised';
        return (
          <View key={it.label} className="flex-1 items-center gap-2">
            <View className="flex-row items-center">
              <View className={`h-0.5 w-7 ${before}`} />
              <View
                className={`h-6 w-6 items-center justify-center ${on ? 'bg-accent' : 'bg-raised'}`}
                style={{ borderRadius: 8, marginHorizontal: 6 }}
              >
                {it.state === 'done' ? (
                  <Icon name="done" size={14} color="#FFFFFF" strokeWidth={2.5} />
                ) : (
                  <View
                    className={
                      it.state === 'current' ? 'h-2 w-2 bg-accent-fg' : 'h-1.5 w-1.5 bg-muted'
                    }
                    style={{ borderRadius: 4 }}
                  />
                )}
              </View>
              <View className={`h-0.5 w-7 ${after}`} />
            </View>
            <Text variant="caption" className={on ? 'text-ink' : 'text-muted'} numberOfLines={1}>
              {it.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
