import { View } from 'react-native';
import { Icon } from './icon';
import { useLabels } from './labels';
import { Text } from './text';

/** Where a pain flag stands (document 09 §3, §4). */
export type PainStatus = 'PENDING' | 'ACTIVE' | 'REVIEW' | 'CLEARED';

/**
 * A pain flag, stated. This is the calmest component in the app on purpose: the athlete reads it
 * on a morning when something hurts, and an alarm would add nothing the body has not already said.
 *
 * Document 09 §11 sets the tone — the app describes the situation and never diagnoses. So the card
 * says what is flagged, since when, and what it reaches; it does not say what is wrong with you.
 *
 * The reach matters and is easy to get wrong: a **PENDING** flag covers only the exercise the pain
 * was reported on, because one report is not a pattern. An **ACTIVE** flag covers every exercise
 * that loads the joint — pain on the squat and pain on the step-down is one knee, not two
 * exercises.
 */
export interface PainFlagCardProps {
  /** Already localised: „koleno levo". */
  joint: string;
  status: PainStatus;
  /** ISO date, formatted by the caller: „od 15. septembra". */
  since: string;
  /** How many reports have landed on this joint. */
  count?: number;
  /** Exercise names this flag currently covers, already localised. */
  covers?: readonly string[];
  /** A ceiling the return brought with it (document 09 §10). */
  ceiling?: string;
}

const PAIN: Record<PainStatus, { label: string; box: string; tint: string }> = {
  PENDING: { label: 'Prijavljeno jednom', box: 'border-warning bg-warning-soft', tint: '#EAB308' },
  ACTIVE: { label: 'Aktivna oznaka', box: 'border-danger bg-danger-soft', tint: '#EF4444' },
  REVIEW: { label: 'Na proveri', box: 'border-warning bg-warning-soft', tint: '#EAB308' },
  CLEARED: { label: 'Ugašena', box: 'border-line bg-surface', tint: '#81858D' },
};

export function PainFlagCard({ joint, status, since, count, covers, ceiling }: PainFlagCardProps) {
  const L = useLabels();
  const s = PAIN[status];
  return (
    <View className={`gap-3 rounded-control border p-4 ${s.box}`}>
      <View className="flex-row items-start gap-3">
        <Icon name="pain" size={20} color={s.tint} />
        <View className="flex-1 gap-0.5">
          <Text variant="body" className="font-semibold">
            {joint}
          </Text>
          <Text variant="bodySm">
            {`${s.label} · ${since}${count !== undefined && count > 1 ? ` · ${count} prijave` : ''}`}
          </Text>
        </View>
      </View>

      {covers?.length ? (
        <View className="gap-1 border-t border-line pt-3">
          <Text variant="caption">{L.covers}</Text>
          <Text variant="bodySm">{covers.join(' · ')}</Text>
        </View>
      ) : null}

      {ceiling ? (
        <Text variant="caption" className="normal-case">
          {ceiling}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * A red flag standing. Nothing about this is negotiable by the app: document 09 §5 says only a
 * clinician clears it — not time, not a new plan, not feeling better.
 *
 * The five questions are shown as answered, because the athlete should be able to see exactly what
 * they said yes to when they take this to a physiotherapist.
 */
export interface RedFlagCardProps {
  joint: string;
  since: string;
  /** The questions answered yes, already localised. */
  answers: readonly string[];
  /** What is locked while it stands, in one line. */
  blocks: string;
}

export function RedFlagCard({ joint, since, answers, blocks }: RedFlagCardProps) {
  const L = useLabels();
  return (
    <View className="gap-3 rounded-control border-2 border-danger bg-danger-soft p-4">
      <View className="flex-row items-start gap-3">
        <Icon name="redFlag" size={22} color="#EF4444" />
        <View className="flex-1 gap-0.5">
          <Text variant="subheading">{`${L.redFlag} — ${joint}`}</Text>
          <Text variant="bodySm">{since}</Text>
        </View>
      </View>

      <Text variant="body">{blocks}</Text>

      <View className="gap-2 border-t border-danger/40 pt-3">
        <Text variant="caption">{L.answeredYes}</Text>
        {answers.map((a) => (
          <View key={a} className="flex-row items-start gap-2">
            <Icon name="done" size={14} color="#EF4444" />
            <Text variant="bodySm" className="flex-1">
              {a}
            </Text>
          </View>
        ))}
      </View>

      <Text variant="caption" className="normal-case">
        {L.clearedByClinicianOnly}
      </Text>
    </View>
  );
}
