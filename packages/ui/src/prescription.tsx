import { View } from 'react-native';
import { formatKg, formatRest, formatRpe } from './format';
import { Icon } from './icon';
import { useLabels } from './labels';
import { Text } from './text';

/**
 * What the plan asks for, in one line: `3×5 @ 82,5 kg · RPE 7–8 · odmor 2:30`. It sits under the
 * exercise name and is read once, before the first set.
 *
 * `why` is the sentence the programme carries for this slot. Document 06 §11 asks that the athlete
 * can always find out why something is in the session, so it is never hidden behind a tap — it is
 * quiet, but it is on the screen.
 */
export interface PrescriptionProps {
  sets?: number;
  reps?: number | [number, number];
  kg?: number;
  seconds?: number;
  rpe?: { min?: number | undefined; max?: number | undefined };
  restSec?: number;
  perSide?: boolean;
  why?: string;
  /** Marks the slot as changed, with the reason: pain, missing equipment, a gate. */
  note?: { icon: 'pain' | 'blocked' | 'locked' | 'repeat'; text: string };
}

export function Prescription({
  sets,
  reps,
  kg,
  seconds,
  rpe,
  restSec,
  perSide,
  why,
  note,
}: PrescriptionProps) {
  const L = useLabels();
  const dose = (() => {
    const repsPart = Array.isArray(reps)
      ? `${reps[0]}–${reps[1]}`
      : reps !== undefined
        ? String(reps)
        : undefined;
    const head =
      sets !== undefined && repsPart
        ? `${sets}×${repsPart}`
        : (repsPart ?? (sets !== undefined ? `${sets} serije` : undefined));
    const time = seconds !== undefined ? `${seconds} s` : undefined;
    const load = kg !== undefined && kg > 0 ? `@ ${formatKg(kg)} kg` : undefined;
    return [head ?? time, load, perSide ? L.perSide : undefined].filter(Boolean).join(' ');
  })();

  const rpePart =
    rpe?.min !== undefined || rpe?.max !== undefined
      ? `RPE ${rpe.min !== undefined ? formatRpe(rpe.min) : ''}${
          rpe.min !== undefined && rpe.max !== undefined ? '–' : ''
        }${rpe.max !== undefined ? formatRpe(rpe.max) : ''}`
      : undefined;

  const parts = [
    dose,
    rpePart,
    restSec !== undefined ? `${L.rest} ${formatRest(restSec)}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View className="gap-1">
      <Text variant="bodySm" tabular className="text-ink">
        {parts}
      </Text>

      {note ? (
        <View className="flex-row items-center gap-1.5">
          <Icon name={note.icon} size={13} color="#EAB308" />
          <Text variant="caption" className="normal-case text-warning">
            {note.text}
          </Text>
        </View>
      ) : null}

      {why ? (
        <Text variant="caption" className="normal-case text-subtle">
          {why}
        </Text>
      ) : null}
    </View>
  );
}
