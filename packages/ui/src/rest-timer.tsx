import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from './icon';
import { Text } from './text';

/**
 * The rest between sets, counted where the list can still be seen. The kit gives the timer a whole
 * screen; here it lives in the session header, because a timer that covers the session hides the
 * one thing the athlete came back to look at — which set is next.
 *
 * Time is read from the clock, never accumulated from ticks: the phone locks between sets, and a
 * counter that only advances while the screen is on comes back wrong.
 */
export interface RestTimerProps {
  /** When the rest started. Undefined means no rest is running. */
  startedAt?: Date | undefined;
  /** What the slot asked for, in seconds. */
  targetSec: number;
  onSkip?: () => void;
  /** Fires once when the target is reached, for haptics and a short sound. */
  onDone?: () => void;
}

function mmss(total: number): string {
  const s = Math.max(0, Math.round(total));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function RestTimer({ startedAt, targetSec, onSkip, onDone }: RestTimerProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [startedAt]);

  const elapsed = startedAt ? (now - startedAt.getTime()) / 1000 : 0;
  const left = targetSec - elapsed;
  const over = left <= 0;

  useEffect(() => {
    if (startedAt && over) onDone?.();
  }, [startedAt, over, onDone]);

  if (!startedAt) return null;

  const progress = Math.min(1, Math.max(0, elapsed / targetSec));

  return (
    <View
      accessibilityRole="timer"
      accessibilityLabel={over ? 'Odmor je istekao' : `Odmor, preostalo ${mmss(left)}`}
      className="gap-2 rounded-control bg-surface px-4 py-3"
    >
      <View className="flex-row items-center gap-3">
        <Icon name="timer" size={18} color={over ? '#84CC16' : '#F97316'} />
        <Text variant="caption" className="flex-1">
          Odmor
        </Text>
        <Text variant="subheading" tabular className={over ? 'text-success' : 'text-ink'}>
          {over ? `+${mmss(-left)}` : mmss(left)}
        </Text>
        {onSkip ? (
          <Pressable accessibilityRole="button" onPress={onSkip} hitSlop={8}>
            <Text variant="label" className="text-muted">
              Preskoči
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View className="h-1.5 w-full overflow-hidden rounded-pill bg-raised">
        <View
          className={`h-full rounded-pill ${over ? 'bg-success' : 'bg-accent'}`}
          style={{ width: `${progress * 100}%` }}
        />
      </View>
    </View>
  );
}
