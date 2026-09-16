import {
  Banner,
  Button,
  EmptyState,
  Prescription,
  SectionHeader,
  SkeletonRow,
  StatTile,
  Text,
} from '@complete-athlete/ui';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Schemas } from '../api/endpoints';

/**
 * Danas — the screen the app is opened for.
 *
 * It takes its data as props and fetches nothing: the container above it talks to the API, and a
 * story hands it the same shape with numbers that are hard to reach in a running app (a finished
 * plan, a level 3 rest, no network). One implementation, two callers.
 */
export type TodayData = {
  date: string;
  week: { index: number; blockId: string; kind: string; calendar: number; repeated: boolean };
  workout: { id: string; sessionId: string; status: string } | null;
  session: {
    template: { session: string };
    sections: { type: string; slots: Slot[] }[];
  } | null;
  plannedSets: number;
  painQuestions: { joint: string; question: string; options: { id: string; label: string }[] }[];
  fatigue: { score: number; level: number; message: string; signals: string[] } | null;
  gates: { id: string; open: boolean; reason: string }[];
  reminders: { text: string }[];
  notice: { message: string; weeksDone: number; startedOn: string } | null;
  aerobic: { minutes: Record<string, number>; reason: string } | null;
};

interface Slot {
  exerciseId: string;
  sets?: number;
  reps?: number | [number, number];
  loadKg?: number;
  minutes?: number;
  rpeTarget?: { min?: number; max?: number };
  restSec?: number;
  perSide?: boolean;
  why?: string;
}

export interface TodayScreenProps {
  data: TodayData | null;
  loading?: boolean;
  error?: string | null;
  /** Localised exercise names, from the library. Falls back to the id so nothing renders blank. */
  exerciseName: (id: string) => string;
  /** Day and date, already written out: „Sreda · 17. septembar". */
  dayLabel: string;
  onStart?: () => void;
  onAnswerPain?: (joint: string) => void;
  onRetry?: () => void;
}

/** Sections that carry the session's point; warmups and cooldowns are read inside the session. */
const HEADLINE = new Set(['MAIN_STRENGTH', 'SKILL', 'POWER', 'CALISTHENICS']);

const SESSION_NAME: Record<string, string> = {
  A: 'Snaga A',
  Z: 'Zone 2',
  B: 'Snaga B',
  R: 'Zone 2 + rad',
  C: 'Snaga C',
  W: 'Zone 2 dodatno',
};

export function TodayScreen({
  data,
  loading,
  error,
  exerciseName,
  dayLabel,
  onStart,
  onAnswerPain,
  onRetry,
}: TodayScreenProps) {
  const insets = useSafeAreaInsets();

  const body = (() => {
    if (error) {
      return (
        <EmptyState
          icon="blocked"
          title="Ne mogu do servera"
          detail={error}
          {...(onRetry ? { action: { label: 'Pokušaj ponovo', onPress: onRetry } } : {})}
        />
      );
    }

    if (loading || !data) {
      return (
        <View className="gap-2">
          <SkeletonRow />
          <SkeletonRow />
        </View>
      );
    }

    // The plan is over: a result, not an empty day (COM-61).
    if (data.notice) {
      return (
        <EmptyState
          icon="doneCircle"
          title="Plan je gotov"
          detail={`${data.notice.weeksDone} nedelja od ${data.notice.startedOn}. Sledeći korak je ponovna procena.`}
        />
      );
    }

    if (!data.workout || !data.session) {
      return (
        <EmptyState
          icon="calendar"
          title="Danas nema treninga"
          detail="Odmor je deo plana. Mobilnost i hodanje su uvek u redu."
        />
      );
    }

    const headline = data.session.sections
      .filter((s) => HEADLINE.has(s.type))
      .flatMap((s) => s.slots);

    return (
      <View className="gap-4">
        <View className="gap-1">
          <Text variant="heading">
            {SESSION_NAME[data.session.template.session] ?? data.session.template.session}
          </Text>
          <Text variant="bodySm">{`${data.plannedSets} serija`}</Text>
        </View>

        <View className="gap-3">
          {headline.map((slot) => (
            <View key={`${slot.exerciseId}-${slot.sets}-${slot.loadKg}`} className="gap-1">
              <Text variant="subheading">{exerciseName(slot.exerciseId)}</Text>
              <Prescription
                {...(slot.sets !== undefined ? { sets: slot.sets } : {})}
                {...(slot.reps !== undefined ? { reps: slot.reps } : {})}
                {...(slot.loadKg !== undefined ? { kg: slot.loadKg } : {})}
                {...(slot.rpeTarget ? { rpe: slot.rpeTarget } : {})}
                {...(slot.restSec !== undefined ? { restSec: slot.restSec } : {})}
                {...(slot.perSide ? { perSide: true } : {})}
              />
            </View>
          ))}
        </View>

        <Button
          label={data.workout.status === 'IN_PROGRESS' ? 'Nastavi trening' : 'Počni trening'}
          icon="forward"
          {...(onStart ? { onPress: onStart } : {})}
        />
      </View>
    );
  })();

  return (
    <View className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 40 }}
        className="px-gutter"
      >
        <Text variant="caption">{dayLabel}</Text>
        {data ? (
          <Text variant="title" className="mt-1">
            {`Nedelja ${data.week.index}`}
          </Text>
        ) : null}
        {data?.week.repeated ? (
          <Text variant="bodySm" className="mt-1">
            Nedelja se ponavlja: uslovi za sledeću fazu još nisu ispunjeni.
          </Text>
        ) : null}

        {/* What the athlete owes an answer to, most urgent first. */}
        <View className="mt-5 gap-2">
          {data?.painQuestions.map((q) => (
            <Banner
              key={q.joint}
              tone="warning"
              title={q.question}
              {...(onAnswerPain
                ? { action: { label: 'Odgovori', onPress: () => onAnswerPain(q.joint) } }
                : {})}
            />
          ))}
          {data?.reminders.map((r) => (
            <Banner key={r.text} tone="info" title={r.text} />
          ))}
          {data?.fatigue && data.fatigue.level > 0 ? (
            <Banner
              tone={data.fatigue.level >= 2 ? 'warning' : 'neutral'}
              title={data.fatigue.message}
              {...(data.fatigue.signals.length > 0
                ? { detail: `Signali: ${data.fatigue.signals.join(', ')}` }
                : {})}
            />
          ) : null}
        </View>

        <View className="mt-6">{body}</View>

        {data && data.gates.length > 0 ? (
          <View className="mt-8">
            <SectionHeader
              title="Kapije"
              meta={`${data.gates.filter((g) => g.open).length} otvorenih`}
            />
            <View className="gap-2">
              {data.gates.map((g) => (
                <Banner
                  key={g.id}
                  tone={g.open ? 'success' : 'neutral'}
                  title={g.id}
                  detail={g.reason}
                />
              ))}
            </View>
          </View>
        ) : null}

        {data?.aerobic ? (
          <View className="mt-8">
            <SectionHeader title="Aerobno ove nedelje" />
            <StatTile
              value={String(Object.values(data.aerobic.minutes).reduce((a, b) => a + b, 0))}
              unit="min"
              label="Zone 2 cilj"
              note={data.aerobic.reason}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

/** The API's own shape, narrowed to what this screen reads. */
export type TodayResponse = Schemas extends { TodayResponse: infer T } ? T : unknown;
