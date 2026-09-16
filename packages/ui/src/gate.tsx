import { View } from 'react-native';
import { Icon } from './icon';
import { Text } from './text';

/**
 * A gate is not a failure. It is a condition the plan is waiting on, and the athlete is owed the
 * exact number: „nedostaje: Zone 2 ≥ 150 min, sada 120" tells you what to do; „nisi spreman" does
 * not.
 *
 * Document 08 §4: gates are decided from history, never from the calendar. So the reason is always
 * a measurement, and when one of them is a clinician's opinion the card says so plainly —
 * self-attested clearance is marked as such (ADR 0013).
 */
export interface GateProps {
  title: string;
  open: boolean;
  /** Verbatim from the engine: what is missing, or why it opened. */
  reason: string;
  /** Each criterion with what it wants and where it stands. */
  criteria?: readonly { label: string; value: string; met: boolean }[];
  /** What opens up when it does: „lagano trčanje", „skok". */
  unlocks?: string;
}

export function Gate({ title, open, reason, criteria, unlocks }: GateProps) {
  return (
    <View
      className={`gap-3 rounded-control border p-4 ${
        open ? 'border-success bg-success-soft' : 'border-line bg-surface'
      }`}
    >
      <View className="flex-row items-start gap-3">
        <Icon
          name={open ? 'doneCircle' : 'locked'}
          size={20}
          color={open ? '#84CC16' : '#81858D'}
        />
        <View className="flex-1 gap-0.5">
          <Text variant="body" className="font-semibold">
            {title}
          </Text>
          <Text variant="bodySm">{reason}</Text>
        </View>
      </View>

      {criteria?.length ? (
        <View className="gap-2 border-t border-line pt-3">
          {criteria.map((c) => (
            <View key={c.label} className="flex-row items-center gap-2">
              <Icon
                name={c.met ? 'done' : 'pending'}
                size={14}
                color={c.met ? '#84CC16' : '#81858D'}
              />
              <Text variant="bodySm" className="flex-1">
                {c.label}
              </Text>
              <Text variant="bodySm" tabular className={c.met ? 'text-success' : 'text-muted'}>
                {c.value}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {unlocks ? (
        <Text variant="caption" className="normal-case">
          {open ? `otvara: ${unlocks}` : `otvorilo bi: ${unlocks}`}
        </Text>
      ) : null}
    </View>
  );
}
