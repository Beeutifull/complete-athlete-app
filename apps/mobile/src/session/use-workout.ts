import { formatKg, formatRpe, type SetValues } from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { workouts } from '../api/endpoints';
import { flushOutbox, logSetOrQueue, useOutboxCount } from '../api/outbox';
import { keys, staleness } from '../api/queries';
import { useSession } from '../auth/session';
import { exerciseNames } from '../content/exercises';
import { haptic } from '../lib/haptics';
import type { TodayData } from '../screens/today';

/** One set as the server records it. */
export interface Row {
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

/** One exercise of the session: its sets, where it sits, how far it is. */
export interface SessionExercise {
  exerciseId: string;
  sectionType: string;
  /** Position among all exercises of the session, from 0. */
  index: number;
  sets: Row[];
  done: number;
}

export interface SessionSection {
  type: string;
  exercises: SessionExercise[];
}

/** What the end-of-session screen reads from the cache. Written here, read by `kraj.tsx`. */
export interface FinishSummary {
  finish: Awaited<ReturnType<typeof workouts.finish>>;
  sessionName: string;
  setsDone: number;
  setsTotal: number;
  tonnageKg: number;
  minutes: number;
  names: Record<string, string>;
}

/**
 * Everything the session screens share: the workout, its sets grouped by section and exercise,
 * and the three things that change it (log a set, finish, abandon). The list screen and the
 * focus screen are two views of this one state, so the hook owns it and neither screen does.
 *
 * `onLogged` is the screen's chance to react to a logged set — start the rest timer, close the
 * open row — without the hook knowing which screen it is.
 */
export function useWorkout(id: string, onLogged?: (setId: string) => void) {
  const { athleteId } = useSession();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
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
      onLogged?.(input.setId);
      void haptic.logged();
    },
  });

  const pending = useOutboxCount(id);
  // Whatever waited for the network is retried on arrival and every half minute after.
  useEffect(() => {
    void flushOutbox();
    const timer = setInterval(() => void flushOutbox(), 30_000);
    return () => clearInterval(timer);
  }, []);
  const retryPending = () => {
    void flushOutbox().then((left) => {
      if (left === 0) void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
    });
  };

  const data = started.data as
    | {
        sets?: Row[];
        readiness?: { score: number; signal: string };
        workout?: { status: string; sessionId?: string; plannedOn?: string };
      }
    | undefined;
  const rows: Row[] = data?.sets ?? [];
  const readiness = data?.readiness;
  const abandoned = data?.workout?.status === 'ABANDONED';
  const plannedOn = data?.workout?.plannedOn;
  const sessionLetter = data?.workout?.sessionId ?? '';
  const sessionName = t(`session.${sessionLetter}`, { defaultValue: 'Sesija' });
  const name = (exerciseId: string) =>
    names.data?.[exerciseId]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? exerciseId;

  // Sets arrive flat; the screens read them the way the session reads: section, then exercise.
  const sections: SessionSection[] = [];
  const exercises: SessionExercise[] = [];
  for (const row of rows) {
    let section = sections.at(-1);
    if (!section || section.type !== row.sectionType) {
      section = { type: row.sectionType, exercises: [] };
      sections.push(section);
    }
    let exercise = section.exercises.at(-1);
    if (!exercise || exercise.exerciseId !== row.exerciseId) {
      exercise = {
        exerciseId: row.exerciseId,
        sectionType: row.sectionType,
        index: exercises.length,
        sets: [],
        done: 0,
      };
      section.exercises.push(exercise);
      exercises.push(exercise);
    }
    exercise.sets.push(row);
    if (row.completed) exercise.done += 1;
  }
  const done = rows.filter((r) => r.completed).length;
  /** The first exercise with something left to do; where „Kreni" and „Nastavi" land. */
  const firstOpen = exercises.find((e) => e.done < e.sets.length);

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

  /** „3 × 5 · 82,5 kg · RPE ≤ 7" — the plan for an exercise on one line. */
  const prescription = (exercise: SessionExercise): string => {
    const first = exercise.sets[0];
    if (!first) return '';
    if (exercise.sectionType === 'ZONE_2') {
      const slot = zoneSlot(exercise.exerciseId);
      return [
        slot?.minutes ? `${slot.minutes} min` : null,
        slot?.hrLo && slot.hrHi ? `${slot.hrLo}–${slot.hrHi} bpm` : null,
      ]
        .filter(Boolean)
        .join(' · ');
    }
    const parts: string[] = [];
    if (first.plannedSeconds !== null) {
      parts.push(`${exercise.sets.length} × ${first.plannedSeconds} s`);
    } else if (first.plannedReps !== null) {
      parts.push(`${exercise.sets.length} × ${first.plannedReps}`);
    } else {
      parts.push(String(exercise.sets.length));
    }
    if (first.plannedKg !== null && first.plannedKg > 0) {
      parts.push(`${formatKg(first.plannedKg)} kg`);
    }
    if (first.plannedRpeMax !== null) parts.push(`RPE ≤ ${formatRpe(first.plannedRpeMax)}`);
    return parts.join(' · ');
  };

  const finish = useMutation({
    mutationFn: () => workouts.finish(id, {}),
    onSuccess: (res) => {
      const doneRows = rows.filter((r) => r.completed);
      const summary: FinishSummary = {
        finish: res,
        sessionName,
        setsDone: doneRows.length,
        setsTotal: rows.length,
        tonnageKg: doneRows.reduce((n, r) => n + (r.actualKg ?? 0) * (r.actualReps ?? 0), 0),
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
      void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
    },
  });

  /** „Boli me": the pain report, pinned to a set when one is at hand. */
  const openPain = (at?: { exerciseId: string; setId: string }) => {
    void haptic.tap();
    const last = rows.filter((r) => r.completed).at(-1);
    const pin = at ?? (last ? { exerciseId: last.exerciseId, setId: last.id } : undefined);
    router.push({ pathname: '/bol/[workoutId]', params: { workoutId: id, ...(pin ?? {}) } });
  };

  const openSwap = (exerciseId: string) =>
    router.push({
      pathname: '/sesija/[id]/zamena',
      params: { id, exerciseId, ...(plannedOn ? { date: plannedOn } : {}) },
    });

  const openAerobic = (exercise: SessionExercise) => {
    const first = exercise.sets[0];
    if (!first) return;
    router.push({
      pathname: '/sesija/[id]/aerobno',
      params: {
        id,
        exerciseId: exercise.exerciseId,
        setId: first.id,
        ...(zoneSlot(exercise.exerciseId) ?? {}),
      },
    });
  };

  return {
    loading: started.isPending,
    rows,
    sections,
    exercises,
    done,
    firstOpen,
    readiness,
    abandoned,
    phase,
    sessionName,
    name,
    prescription,
    pending,
    retryPending,
    log,
    finish,
    abandon,
    openPain,
    openSwap,
    openAerobic,
  };
}
