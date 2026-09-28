import {
  Banner,
  BottomDock,
  Button,
  Prescription,
  RestTimer,
  SectionHeader,
  SetRow,
  type SetValues,
  Sheet,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { workouts } from '../../../src/api/endpoints';
import { flushOutbox, logSetOrQueue, useOutboxCount } from '../../../src/api/outbox';
import { keys, staleness } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';
import { exerciseNames } from '../../../src/content/exercises';
import { haptic } from '../../../src/lib/haptics';
import type { TodayData } from '../../../src/screens/today';
import type { FinishSummary } from './kraj';

interface Row {
  id: string;
  exerciseId: string;
  sectionType: string;
  setIndex: number;
  plannedReps: number | null;
  plannedKg: number | null;
  plannedSeconds: number | null;
  plannedRpeMax: number | null;
  actualReps: number | null;
  actualKg: number | null;
  rpe: number | null;
  completed: boolean;
}

/**
 * C4 — the session, in the gym. Sets open where they stand; the list never leaves the screen.
 * The nav counts sets („7 od 18") and fills a bar; the rest timer sits on top after every logged
 * set; the dock at the bottom names what comes next. A banner says when the week is not a normal
 * week (easy, assessment) or when the check-in made today lighter. „Boli me" is one tap away.
 */
export default function SessionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { athleteId } = useSession();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<SetValues>({});
  const [restFrom, setRestFrom] = useState<Date | undefined>(undefined);
  const [askAbandon, setAskAbandon] = useState(false);
  const [startedAt] = useState(() => Date.now());

  const started = useQuery({
    queryKey: keys.workout(id),
    queryFn: () => workouts.start(id, {}),
    staleTime: staleness.today,
  });
  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    staleTime: staleness.content,
  });
  const today = queryClient.getQueryData<TodayData>(keys.today(athleteId ?? ''));
  const phase = today?.workout?.id === id ? today.session?.phase : undefined;

  const log = useMutation({
    mutationFn: (input: { setId: string; values: SetValues }) =>
      logSetOrQueue(id, input.setId, {
        ...(input.values.kg !== undefined ? { actualKg: input.values.kg } : {}),
        ...(input.values.reps !== undefined ? { actualReps: input.values.reps } : {}),
        ...(input.values.rpe !== undefined ? { rpe: input.values.rpe } : {}),
        completed: true,
      }),
    onSuccess: (res, input) => {
      if (res.queued) {
        // No server yet: the row turns done on the phone, and the outbox carries it later.
        queryClient.setQueryData(keys.workout(id), (old: { sets?: Row[] } | undefined) =>
          old
            ? {
                ...old,
                sets: (old.sets ?? []).map((r) =>
                  r.id === input.setId
                    ? {
                        ...r,
                        completed: true,
                        actualKg: input.values.kg ?? r.actualKg,
                        actualReps: input.values.reps ?? r.actualReps,
                        rpe: input.values.rpe ?? r.rpe,
                      }
                    : r,
                ),
              }
            : old,
        );
      } else {
        void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
        void flushOutbox().then((left) => {
          if (left === 0) void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
        });
      }

      setOpen(null);
      setRestFrom(new Date());
      void haptic.logged();
    },
  });

  const pending = useOutboxCount(id);
  // Whatever waited for the network is retried on arrival and every half minute after.
  useEffect(() => {
    void flushOutbox();
    const t = setInterval(() => void flushOutbox(), 30_000);
    return () => clearInterval(t);
  }, []);
  const rows = ((started.data as { sets?: Row[] } | undefined)?.sets ?? []) as Row[];
  const readiness = (started.data as { readiness?: { score: number; signal: string } } | undefined)
    ?.readiness;
  const status = (started.data as { workout?: { status: string } } | undefined)?.workout?.status;
  const abandoned = status === 'ABANDONED';
  const name = (exerciseId: string) =>
    names.data?.[exerciseId]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? exerciseId;
  const sessionLetter =
    (started.data as { workout?: { sessionId?: string } } | undefined)?.workout?.sessionId ?? '';
  const sessionName = t(`session.${sessionLetter}`, { defaultValue: 'Sesija' });

  const plannedOn = (started.data as { workout?: { plannedOn?: string } } | undefined)?.workout
    ?.plannedOn;
  // The Zone 2 slot carries minutes and the pulse range; the set record does not.
  const zoneSlot = (exId: string) => {
    const slot = today?.session?.sections
      .find((s) => s.type === 'ZONE_2')
      ?.slots.find((s) => s.exerciseId === exId) as
      | { minutes?: number; hr?: [number, number] }
      | undefined;
    if (!slot) return undefined;
    return {
      ...(slot.minutes ? { minutes: String(slot.minutes) } : {}),
      ...(slot.hr ? { hrLo: String(slot.hr[0]), hrHi: String(slot.hr[1]) } : {}),
    };
  };

  const finish = useMutation({
    mutationFn: () => workouts.finish(id, {}),
    onSuccess: (res) => {
      const done = rows.filter((r) => r.completed);
      const summary: FinishSummary = {
        finish: res,
        sessionName,
        setsDone: done.length,
        setsTotal: rows.length,
        tonnageKg: done.reduce((n, r) => n + (r.actualKg ?? 0) * (r.actualReps ?? 0), 0),
        minutes: Math.max(1, Math.round((Date.now() - startedAt) / 60_000)),
        names: Object.fromEntries(rows.map((r) => [r.exerciseId, name(r.exerciseId)])),
      };
      queryClient.setQueryData([...keys.workout(id), 'finish'], summary);
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
      router.replace(`/sesija/${id}/kraj`);
    },
  });

  const abandon = useMutation({
    mutationFn: () => workouts.abandon(id),
    onSuccess: () => {
      setAskAbandon(false);
      void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
    },
  });

  // Sets arrive flat; the screen groups them the way the session reads: section, then exercise.
  const sections: { type: string; exercises: { exerciseId: string; sets: Row[] }[] }[] = [];
  for (const row of rows) {
    let section = sections.at(-1);
    if (!section || section.type !== row.sectionType) {
      section = { type: row.sectionType, exercises: [] };
      sections.push(section);
    }
    let exercise = section.exercises.at(-1);
    if (!exercise || exercise.exerciseId !== row.exerciseId) {
      exercise = { exerciseId: row.exerciseId, sets: [] };
      section.exercises.push(exercise);
    }
    exercise.sets.push(row);
  }

  const done = rows.filter((r) => r.completed).length;
  const current = rows.find((r) => r.id === open) ?? rows.find((r) => !r.completed);
  // The dock names the exercise after the one being worked, with how many sets it has.
  const upcoming = sections
    .flatMap((s) => s.exercises)
    .find(
      (e) =>
        current &&
        e.exerciseId !== current.exerciseId &&
        e.sets.some((s) => !s.completed) &&
        e.sets[0] &&
        rows.indexOf(e.sets[0]) > rows.indexOf(current),
    );

  const openPain = () => {
    void haptic.tap();
    const at = rows.find((r) => r.id === open) ?? rows.filter((r) => r.completed).at(-1);
    router.push({
      pathname: '/bol/[workoutId]',
      params: { workoutId: id, ...(at ? { exerciseId: at.exerciseId, setId: at.id } : {}) },
    });
  };

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={`${sessionName}${phase === 'DELOAD' ? ` · ${t('session2.easyWeek')}` : phase === 'ASSESSMENT' ? ` · ${t('session2.assessment')}` : abandoned ? ` · ${t('session2.abandonedShort')}` : ''}`}
        onBack={() =>
          abandoned || done === 0 || done === rows.length ? router.back() : setAskAbandon(true)
        }
        step={{
          step: Math.min(done + 1, Math.max(rows.length, 1)),
          total: Math.max(rows.length, 1),
        }}
        progress={rows.length > 0 ? done / rows.length : 0}
        action={{ icon: 'pain', label: t('ui.painButton'), onPress: openPain }}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 140, gap: 8 }} className="px-gutter">
        {abandoned ? (
          <Banner
            tone="neutral"
            title={t('session2.abandoned', { count: done })}
            detail={t('session2.abandonedDetail')}
          />
        ) : phase === 'DELOAD' ? (
          <Banner
            tone="warning"
            title={t('session2.deloadTitle')}
            detail={t('session2.deloadDetail')}
          />
        ) : phase === 'ASSESSMENT' ? (
          <Banner
            tone="info"
            title={t('session2.assessTitle')}
            detail={t('session2.assessDetail')}
          />
        ) : readiness && readiness.signal !== 'NORMAL' ? (
          <Banner
            tone="warning"
            title={t(
              readiness.signal === 'REDUCED'
                ? 'session2.readinessReduced'
                : 'session2.readinessNoIncrease',
              { score: readiness.score },
            )}
          />
        ) : null}

        {pending > 0 ? (
          <Banner
            tone="neutral"
            title={t('session2.pending', { count: pending })}
            detail={t('session2.pendingDetail')}
            action={{
              label: t('today.retry'),
              onPress: () => {
                void flushOutbox().then((left) => {
                  if (left === 0)
                    void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
                });
              },
            }}
          />
        ) : null}
        {restFrom && !abandoned ? (
          <RestTimer
            startedAt={restFrom}
            targetSec={150}
            onSkip={() => setRestFrom(undefined)}
            onDone={() => void haptic.restDone()}
          />
        ) : null}

        {started.isPending ? <Text variant="bodySm">{t('session.loading')}</Text> : null}

        {sections.map((section) => (
          <View key={`${section.type}-${section.exercises[0]?.exerciseId}`}>
            <SectionHeader
              title={t(`section.${section.type}`, { defaultValue: section.type })}
              meta={t('today.sets', {
                count: section.exercises.reduce((n, e) => n + e.sets.length, 0),
              })}
            />
            {section.exercises.map((exercise) => {
              const first = exercise.sets[0];
              return (
                <View key={exercise.exerciseId} className="mb-3 gap-1">
                  <View className="flex-row items-center justify-between">
                    <Text variant="subheading">{name(exercise.exerciseId)}</Text>
                    {!abandoned &&
                    section.type !== 'ZONE_2' &&
                    exercise.sets.some((r) => !r.completed) ? (
                      <Pressable
                        accessibilityRole="button"
                        hitSlop={8}
                        onPress={() =>
                          router.push({
                            pathname: '/sesija/[id]/zamena',
                            params: {
                              id,
                              exerciseId: exercise.exerciseId,
                              ...(plannedOn ? { date: plannedOn } : {}),
                            },
                          })
                        }
                      >
                        <Text variant="label" className="text-accent">
                          {t('session2.swap')}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                  {first ? (
                    <View className="mb-1">
                      <Prescription
                        sets={exercise.sets.length}
                        {...(first.plannedReps !== null ? { reps: first.plannedReps } : {})}
                        {...(first.plannedKg !== null ? { kg: first.plannedKg } : {})}
                        {...(first.plannedSeconds !== null
                          ? { seconds: first.plannedSeconds }
                          : {})}
                        {...(first.plannedRpeMax !== null
                          ? { rpe: { max: first.plannedRpeMax } }
                          : {})}
                      />
                    </View>
                  ) : null}
                  {section.type === 'ZONE_2' && first && !abandoned ? (
                    <Button
                      label={
                        first.completed ? `✓ ${t('session2.logAerobic')}` : t('session2.logAerobic')
                      }
                      variant="secondary"
                      disabled={first.completed}
                      onPress={() =>
                        router.push({
                          pathname: '/sesija/[id]/aerobno',
                          params: {
                            id,
                            exerciseId: exercise.exerciseId,
                            setId: first.id,
                            ...(zoneSlot(exercise.exerciseId) ?? {}),
                          },
                        })
                      }
                    />
                  ) : null}
                  {(section.type === 'ZONE_2' ? [] : exercise.sets).map((row) => (
                    <SetRow
                      key={row.id}
                      index={row.setIndex}
                      state={
                        open === row.id
                          ? 'open'
                          : row.completed
                            ? 'done'
                            : abandoned
                              ? 'skipped'
                              : 'waiting'
                      }
                      planned={{
                        ...(row.plannedKg !== null ? { kg: row.plannedKg } : {}),
                        ...(row.plannedReps !== null ? { reps: row.plannedReps } : {}),
                      }}
                      values={
                        open === row.id
                          ? draft
                          : {
                              ...(row.actualKg !== null ? { kg: row.actualKg } : {}),
                              ...(row.actualReps !== null ? { reps: row.actualReps } : {}),
                              ...(row.rpe !== null ? { rpe: row.rpe } : {}),
                            }
                      }
                      {...(row.plannedRpeMax !== null
                        ? { targetRpe: { max: row.plannedRpeMax } }
                        : {})}
                      {...(row.plannedKg === null ? { stepMode: 'none' as const } : {})}
                      saving={log.isPending && open === row.id}
                      {...(abandoned
                        ? {}
                        : {
                            onOpen: () => {
                              setOpen(row.id);
                              setDraft({
                                ...((row.actualKg ?? row.plannedKg)
                                  ? { kg: row.actualKg ?? row.plannedKg ?? 0 }
                                  : {}),
                                ...((row.actualReps ?? row.plannedReps)
                                  ? { reps: row.actualReps ?? row.plannedReps ?? 0 }
                                  : {}),
                                ...(row.rpe !== null ? { rpe: row.rpe } : {}),
                              });
                            },
                          })}
                      onChange={setDraft}
                      onConfirm={() => log.mutate({ setId: row.id, values: draft })}
                      onPain={openPain}
                    />
                  ))}
                </View>
              );
            })}
          </View>
        ))}

        {rows.length > 0 && !abandoned ? (
          <View className="mt-2 gap-2">
            <Pressable
              accessibilityRole="button"
              onPress={openPain}
              className="h-10 items-center justify-center rounded-row bg-surface active:opacity-80"
            >
              <Text variant="label" style={{ color: '#EF4444' }}>
                {t('ui.painButton')}
              </Text>
            </Pressable>
            <Button
              label={t('session.finish')}
              icon="done"
              loading={finish.isPending}
              onPress={() => finish.mutate()}
            />
          </View>
        ) : null}
        {abandoned ? (
          <Button
            label={t('session2.toToday')}
            variant="secondary"
            onPress={() => router.replace('/')}
          />
        ) : null}
      </ScrollView>

      {upcoming && !abandoned ? (
        <View
          className="absolute right-0 bottom-0 left-0 px-gutter"
          style={{ paddingBottom: insets.bottom + 8 }}
        >
          <BottomDock
            eyebrow={t('session2.next')}
            title={name(upcoming.exerciseId)}
            meta={t('session2.setsLeft', { n: upcoming.sets.filter((s) => !s.completed).length })}
            ring={{ value: done / Math.max(rows.length, 1), label: String(upcoming.sets.length) }}
            action={{
              icon: 'forward',
              label: t('common.continue'),
              onPress: () => {
                const next = upcoming.sets.find((s) => !s.completed);
                if (next) setOpen(next.id);
              },
            }}
          />
        </View>
      ) : null}

      <Sheet
        open={askAbandon}
        onClose={() => setAskAbandon(false)}
        title={t('session2.abandonTitle')}
      >
        <View className="gap-3">
          <Text variant="bodySm" className="text-center">
            {t('session2.abandonBody', { count: done })}
          </Text>
          <Button
            label={t('session2.continue')}
            icon="forward"
            onPress={() => setAskAbandon(false)}
          />
          <Button
            label={t('session2.abandon')}
            variant="secondary"
            loading={abandon.isPending}
            onPress={() => abandon.mutate()}
          />
        </View>
      </Sheet>
    </View>
  );
}
