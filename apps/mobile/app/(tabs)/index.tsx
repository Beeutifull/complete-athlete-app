import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../src/api/client';
import { assessments, assignments, programs, progress, workouts } from '../../src/api/endpoints';
import { keys, staleness } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import { exerciseNames } from '../../src/content/exercises';
import { todayIn } from '../../src/lib/dates';
import { type TodayData, type TodayExtras, TodayScreen } from '../../src/screens/today';

/** Danas: one call for the day, a few quiet ones around it, one screen. */
export default function TodayRoute() {
  const { athleteId, timezone } = useSession();
  const { i18n } = useTranslation();
  const router = useRouter();
  const id = athleteId ?? '';
  // `?date=` lets a reviewer open another day of the plan; the athlete never passes it.
  const { date: dateParam } = useLocalSearchParams<{ date?: string }>();
  const date = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : todayIn(timezone);

  const today = useQuery({
    queryKey: keys.today(id, dateParam),
    queryFn: () => workouts.today(id, dateParam),
    enabled: !!athleteId,
    staleTime: staleness.today,
    refetchOnWindowFocus: true,
    // A failed refetch keeps the last known day on screen (the „bez mreže" face).
    retry: 1,
  });
  const data = (today.data as TodayData | undefined) ?? null;

  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    enabled: !!athleteId,
    staleTime: staleness.content,
  });

  // An athlete with no plan yet is not an error: a 404 here means „choose or assess".
  const noPlan = today.error instanceof ApiError && today.error.status === 404;
  // 409 „program starts on 2026-09-28": assigned, not yet open.
  const startsOnIso =
    today.error instanceof ApiError && today.error.status === 409
      ? /(\d{4}-\d{2}-\d{2})/.exec(today.error.message)?.[1]
      : undefined;
  const offline = today.isError && !noPlan && !startsOnIso && !!data;
  const error =
    today.isError && !noPlan && !startsOnIso && !data
      ? today.error instanceof ApiError
        ? today.error.message
        : 'Nema veze sa serverom.'
      : null;

  const latest = useQuery({
    queryKey: [...keys.athlete(id), 'assessment', 'latest'],
    queryFn: () => assessments.latest(id),
    enabled: !!athleteId && noPlan,
    retry: false,
  });

  const prog = useQuery({
    queryKey: keys.progress(id),
    queryFn: () => progress.get(id),
    enabled: !!athleteId && !!data,
    staleTime: staleness.progress,
  });

  const active = useQuery({
    queryKey: keys.assignment(id),
    queryFn: () => assignments.active(id),
    enabled: !!athleteId && !!data,
  });
  const template = useQuery({
    queryKey: [...keys.program(active.data?.templateId ?? ''), 'full'],
    queryFn: () => programs.get(active.data?.templateId ?? '', true),
    enabled: !!active.data?.templateId,
    staleTime: staleness.content,
  });

  // ---- extras from the quiet calls
  const week = data?.week.index;
  const zoneWeek = prog.data?.zone2.find((z) => z.week === week) ?? prog.data?.zone2.at(-1);
  const squat =
    prog.data?.strength.find((s) => s.exerciseId === 'back_squat') ?? prog.data?.strength[0];
  const first = squat?.points[0]?.e1rm;
  const last = squat?.points.at(-1)?.e1rm;
  const sessionId = data?.session?.template.session;
  const training = template.data?.body?.blocks.find((b) => b.type === 'TRAINING');
  const sessionMinutes = training?.sessions.find((s) => s.meta.id === sessionId)?.meta
    .targetMinutes;
  const extras: TodayExtras = {
    ...(sessionMinutes ? { sessionMinutes } : {}),
    ...(zoneWeek ? { zone2: { minutes: zoneWeek.minutes, planned: zoneWeek.planned } } : {}),
    ...(squat && first !== undefined && last !== undefined
      ? { e1rm: { exerciseId: squat.exerciseId, first, last } }
      : {}),
    ...(prog.data?.zone2[0] ? { zone2First: prog.data.zone2[0].minutes } : {}),
    hasAssessment: latest.isSuccess,
    ...(template.data?.body
      ? { minStrengthHours: template.data.body.scheduling.minHoursBetweenStrength }
      : {}),
  };

  // The date in the app's language, from the platform rather than a hand-written month list.
  const locale = i18n.language === 'en' ? 'en-GB' : 'sr-Latn-RS';
  const d = new Date(`${date}T12:00:00Z`);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const dayLabel = `${cap(new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(d))} · ${new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)}`;
  const DAY_INDEX: Record<string, number> = {
    MON: 21,
    TUE: 22,
    WED: 23,
    THU: 24,
    FRI: 25,
    SAT: 26,
    SUN: 27,
  };
  const dayName = (code: string) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, 8, DAY_INDEX[code] ?? 21)),
    );

  return (
    <TodayScreen
      data={data}
      extras={extras}
      loading={today.isPending && !!athleteId}
      offline={offline}
      error={error}
      noPlan={noPlan}
      startsOn={
        startsOnIso
          ? new Intl.DateTimeFormat(locale, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              timeZone: 'UTC',
            }).format(new Date(`${startsOnIso}T12:00:00Z`))
          : undefined
      }
      dayLabel={dayLabel}
      dayName={dayName}
      formatDate={(iso) =>
        new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
          new Date(`${iso}T12:00:00Z`),
        )
      }
      exerciseName={(exId) => names.data?.[exId]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? exId}
      onStart={() => {
        const w = data?.workout;
        if (!w) return;
        // A session not yet started goes through the check-in first (C3); a started one resumes.
        router.push(w.status === 'IN_PROGRESS' ? `/sesija/${w.id}` : `/sesija/${w.id}/checkin`);
      }}
      onAnswerPain={(joint) => router.push({ pathname: '/bol/odgovor', params: { joint } })}
      onDeload={() => router.push('/umor')}
      onRetry={() => void today.refetch()}
      onOpenGates={() => router.push('/spremnost')}
      onOpenWeek={() => router.push('/nedelja')}
      onOpenBody={() => router.push('/telo')}
      onStartAssessment={() => router.push('/podesavanje/procena')}
      onChoosePlan={() =>
        router.push(
          startsOnIso && active.data
            ? `/podesavanje/plan/${active.data.templateId}`
            : '/podesavanje/plan',
        )
      }
    />
  );
}
