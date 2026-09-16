import {
  Banner,
  Button,
  EmptyState,
  ListRow,
  Prescription,
  SkeletonRow,
  StatTile,
  Text,
} from '@complete-athlete/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Danas — the screen the app is opened for.
 *
 * It takes its data as props and fetches nothing: the container above it talks to the API, and a
 * story hands it the same shape with numbers that are hard to reach in a running app (a finished
 * plan, a level 3 rest, no network). One implementation, two callers.
 *
 * The composition follows what the athlete came for. The session is one raised object carrying its
 * own action; the things owed an answer sit above it, because they change what the session will
 * be; the gates sit below as a single line, because they are reference, not today's job.
 */
export interface TodayData {
  date: string;
  week: { index: number; blockId: string; kind: string; calendar: number; repeated: boolean };
  workout: { id: string; sessionId: string; status: string } | null;
  session: { template: { session: string }; sections: { type: string; slots: Slot[] }[] } | null;
  plannedSets: number;
  painQuestions: { joint: string; question: string }[];
  fatigue: { score: number; level: number; message: string; signals: string[] } | null;
  gates: { id: string; open: boolean; reason: string }[];
  reminders: { text: string }[];
  notice: { message: string; weeksDone: number; startedOn: string } | null;
  aerobic: { minutes: Record<string, number>; reason: string } | null;
}

interface Slot {
  exerciseId: string;
  sets?: number;
  reps?: number | [number, number];
  loadKg?: number;
  rpeTarget?: { min?: number; max?: number };
  restSec?: number;
  perSide?: boolean;
}

export interface TodayScreenProps {
  data: TodayData | null;
  loading?: boolean;
  error?: string | null;
  exerciseName: (id: string) => string;
  /** Day and date, already written out: „Četvrtak · 17. septembar". */
  dayLabel: string;
  onStart?: () => void;
  onAnswerPain?: (joint: string) => void;
  onOpenGates?: () => void;
  onRetry?: () => void;
}

/** Sections that carry the session's point; warmups and cooldowns are read inside the session. */
const HEADLINE = new Set(['MAIN_STRENGTH', 'SKILL', 'POWER', 'CALISTHENICS']);

export function TodayScreen({
  data,
  loading,
  error,
  exerciseName,
  dayLabel,
  onStart,
  onAnswerPain,
  onOpenGates,
  onRetry,
}: TodayScreenProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const openGates = data?.gates.filter((g) => g.open).length ?? 0;

  return (
    <View className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 40 }}
        className="px-gutter"
      >
        <Text variant="caption">{dayLabel}</Text>
        {data ? (
          <View className="mt-1 flex-row items-baseline gap-3">
            <Text variant="title">{t('today.week', { index: data.week.index })}</Text>
            {data.week.repeated ? (
              <View className="rounded-sm bg-warning-soft px-2 py-1">
                <Text variant="caption" className="text-warning">
                  {t('today.repeated')}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* What the athlete owes an answer to. Above the session, because it changes the session. */}
        {data ? (
          <View className="mt-4 gap-2">
            {data.painQuestions.map((q) => (
              <Banner
                key={q.joint}
                tone="warning"
                title={q.question}
                {...(onAnswerPain
                  ? {
                      action: { label: t('common.continue'), onPress: () => onAnswerPain(q.joint) },
                    }
                  : {})}
              />
            ))}
            {data.reminders.map((r) => (
              <Banner key={r.text} tone="info" title={r.text} />
            ))}
            {data.fatigue && data.fatigue.level > 0 ? (
              <Banner
                tone={data.fatigue.level >= 2 ? 'warning' : 'neutral'}
                title={data.fatigue.message}
                {...(data.fatigue.signals.length > 0
                  ? { detail: data.fatigue.signals.join(' · ') }
                  : {})}
              />
            ) : null}
          </View>
        ) : null}

        <View className="mt-5">
          {error ? (
            <EmptyState
              icon="blocked"
              title={t('today.noServer')}
              detail={error}
              {...(onRetry ? { action: { label: t('today.retry'), onPress: onRetry } } : {})}
            />
          ) : loading || !data ? (
            <View className="gap-2">
              <SkeletonRow />
              <SkeletonRow />
            </View>
          ) : data.notice ? (
            <EmptyState
              icon="doneCircle"
              title={t('today.planDone')}
              detail={t('today.planDoneDetail', {
                weeks: data.notice.weeksDone,
                from: data.notice.startedOn,
              })}
            />
          ) : !data.workout || !data.session ? (
            <EmptyState
              icon="calendar"
              title={t('today.restDay')}
              detail={t('today.restDayDetail')}
            />
          ) : (
            /* The session: one raised object that carries its own action. */
            <View className="gap-4 rounded-xl bg-surface p-4">
              <View className="flex-row items-end justify-between gap-3">
                <View className="flex-1">
                  <Text variant="heading">
                    {t(`session.${data.session.template.session}`, {
                      defaultValue: data.session.template.session,
                    })}
                  </Text>
                </View>
                <View className="items-end">
                  <Text variant="display" tabular className="text-accent">
                    {String(data.plannedSets)}
                  </Text>
                  <Text variant="caption">{t('today.setsLabel')}</Text>
                </View>
              </View>

              <View className="gap-3 border-t border-line pt-4">
                {data.session.sections
                  .filter((s) => HEADLINE.has(s.type))
                  .flatMap((s) => s.slots)
                  .map((slot) => (
                    <View
                      key={`${slot.exerciseId}-${slot.sets}-${slot.loadKg}`}
                      className="gap-0.5"
                    >
                      <Text variant="body" className="font-semibold">
                        {exerciseName(slot.exerciseId)}
                      </Text>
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
                label={
                  data.workout.status === 'IN_PROGRESS'
                    ? t('today.continueWorkout')
                    : t('today.startWorkout')
                }
                icon="forward"
                {...(onStart ? { onPress: onStart } : {})}
              />
            </View>
          )}
        </View>

        {data?.aerobic ? (
          <View className="mt-4 flex-row gap-3">
            <StatTile
              value={String(Object.values(data.aerobic.minutes).reduce((a, b) => a + b, 0))}
              unit="min"
              label={t('today.zone2Goal')}
              note={data.aerobic.reason}
            />
          </View>
        ) : null}

        {/* Gates are reference, not the day's job: one line that opens the readiness screen. */}
        {data && data.gates.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onOpenGates}
            disabled={!onOpenGates}
            className="mt-4 active:opacity-80"
          >
            <ListRow
              title={t('today.gates')}
              meta={t('today.gatesOpen', { open: openGates, total: data.gates.length })}
              icon={openGates > 0 ? 'doneCircle' : 'locked'}
              tileClassName={openGates > 0 ? 'bg-success' : 'bg-raised'}
            />
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}
