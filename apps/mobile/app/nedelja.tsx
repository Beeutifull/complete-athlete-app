import {
  Banner,
  DayStrip,
  type DayStripDay,
  ListRow,
  StatTile,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assignments, programs, progress, workouts } from '../src/api/endpoints';
import { keys, staleness } from '../src/api/queries';
import { useSession } from '../src/auth/session';
import { addDays, todayIn, weekdayShort } from '../src/lib/dates';
import { strengthConflict, WEEKDAYS, type Weekday, weekdayIndex } from '../src/plan/schedule';
import type { TodayData } from '../src/screens/today';

/**
 * C2 — the week: seven days on a strip, the sessions under it with what happened to each, the
 * strength spacing, and two numbers (Zone 2 minutes, sessions done). Nothing here is edited;
 * it is the place to see where the week stands when Danas shows only the day.
 */
export default function WeekRoute() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId, timezone } = useSession();
  const id = athleteId ?? '';
  const today = todayIn(timezone);
  const lang = i18n.language === 'en' ? 'en' : 'sr';

  const day = useQuery({
    queryKey: keys.today(id),
    queryFn: () => workouts.today(id),
    enabled: !!athleteId,
    staleTime: staleness.today,
  });
  const data = day.data as TodayData | undefined;
  const active = useQuery({
    queryKey: keys.assignment(id),
    queryFn: () => assignments.active(id),
    enabled: !!athleteId,
  });
  const template = useQuery({
    queryKey: [...keys.program(active.data?.templateId ?? ''), 'full'],
    queryFn: () => programs.get(active.data?.templateId ?? '', true),
    enabled: !!active.data?.templateId,
    staleTime: staleness.content,
  });
  const prog = useQuery({
    queryKey: keys.progress(id),
    queryFn: () => progress.get(id),
    enabled: !!athleteId,
    staleTime: staleness.progress,
  });

  // The plan week starts on the start date's weekday; walk back from today to its first day.
  const startDate = active.data?.startDate ?? today;
  // Before the plan opens there is no current week: the first plan week is shown instead.
  const anchor = today < startDate ? startDate : today;
  const offset = (weekdayIndex(anchor) - weekdayIndex(startDate) + 7) % 7;
  const weekStart = addDays(anchor, -offset);
  const weekEnd = addDays(weekStart, 6);
  const list = useQuery({
    queryKey: [...keys.sessions(id), weekStart],
    queryFn: () => workouts.list(id, { from: weekStart, to: weekEnd }),
    enabled: !!athleteId,
    staleTime: staleness.today,
  });
  const [selected, setSelected] = useState(today);

  const mapping = (active.data?.dayMapping ?? {}) as Record<string, Weekday>;
  const training = template.data?.body?.blocks.find((b) => b.type === 'TRAINING');
  const sessionName = (sid: string) =>
    training?.sessions.find((s) => s.meta.id === sid)?.meta.name ??
    t(`session.${sid}`, { defaultValue: sid });
  const minutesOf = (sid: string) =>
    training?.sessions.find((s) => s.meta.id === sid)?.meta.targetMinutes;
  const strengthIds = (training?.sessions ?? [])
    .filter((s) => s.meta.primaryType === 'STRENGTH')
    .map((s) => s.meta.id);
  const minHours = template.data?.body?.scheduling.minHoursBetweenStrength ?? 48;
  const conflict = strengthConflict(strengthIds, mapping, minHours);

  const items = list.data?.items ?? [];
  const byDate = new Map(items.map((w) => [w.plannedOn, w]));
  const dateOf = (sid: string) => {
    const d = mapping[sid];
    return d
      ? addDays(weekStart, (WEEKDAYS.indexOf(d) - weekdayIndex(weekStart) + 7) % 7)
      : undefined;
  };

  const days: DayStripDay[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    const w = byDate.get(date);
    const sid = Object.entries(mapping).find(
      ([, d]) => WEEKDAYS.indexOf(d) === weekdayIndex(date),
    )?.[0];
    const state = w
      ? w.status === 'COMPLETED'
        ? 'done'
        : w.status === 'ABANDONED'
          ? 'abandoned'
          : date < today
            ? 'missed'
            : 'planned'
      : sid
        ? date < today
          ? 'missed'
          : 'planned'
        : 'rest';
    return {
      date,
      weekday: weekdayShort(date, lang),
      day: Number(date.slice(8, 10)),
      state,
      ...(sid ? { session: sid } : {}),
    };
  });

  const order = template.data?.body?.scheduling.order ?? Object.keys(mapping);
  const planned = order.filter((sid) => mapping[sid]);
  const doneCount = items.filter((w) => w.status === 'COMPLETED').length;
  const zone = prog.data?.zone2.find((z) => z.week === data?.week.index) ?? prog.data?.zone2.at(-1);
  const dayName = (d: Weekday) =>
    new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'sr-Latn-RS', {
      weekday: 'long',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2026, 8, 21 + WEEKDAYS.indexOf(d))));

  const statusOf = (sid: string) => {
    const date = dateOf(sid);
    const w = date ? byDate.get(date) : undefined;
    if (w?.status === 'COMPLETED') return { meta: t('week.done'), value: '✓' };
    if (w?.status === 'IN_PROGRESS') return { meta: t('week.today'), value: t('week.inProgress') };
    if (w?.status === 'ABANDONED') return { meta: t('week.abandoned'), value: '—' };
    if (date && date < today) return { meta: t('week.missed'), value: '—' };
    const gate = data?.gates.find((g) => !g.open && sid === 'C');
    if (gate) return { meta: t('week.lockedByGate'), value: '—' };
    const min = minutesOf(sid);
    return {
      meta: date === today ? t('week.today') : t('week.planned'),
      value: min ? `${min} min` : '',
    };
  };

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('today.week', { index: data?.week.index ?? '' })}
        onBack={() => router.back()}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <DayStrip days={days} selected={selected} onSelect={setSelected} />

        <View className="gap-2">
          <Text variant="label">{t('week.sessions')}</Text>
          <View>
            {planned.map((sid) => {
              const st = statusOf(sid);
              const d = mapping[sid];
              const date = dateOf(sid);
              return (
                <ListRow
                  key={sid}
                  title={`${sid} · ${sessionName(sid)}`}
                  meta={`${d ? dayName(d).toLowerCase() : ''} · ${st.meta}`}
                  value={st.value}
                  trailing="chevron"
                  onPress={() => {
                    const w = date ? byDate.get(date) : undefined;
                    if (w && w.status !== 'COMPLETED')
                      router.push(
                        w.status === 'IN_PROGRESS' ? `/sesija/${w.id}` : `/sesija/${w.id}/checkin`,
                      );
                  }}
                />
              );
            })}
          </View>
        </View>

        {strengthIds.length >= 2 ? (
          <Banner
            tone={conflict ? 'danger' : 'warning'}
            title={
              conflict
                ? t('plan.conflictChip', { a: conflict.a, b: conflict.b, hours: conflict.hours })
                : t('week.gapOk', { hours: gapHours(strengthIds, mapping) })
            }
            detail={
              conflict
                ? t('plan.conflictText', { hours: minHours })
                : t('week.gapDetail', { hours: minHours })
            }
          />
        ) : null}

        <View className="flex-row gap-3">
          <StatTile
            label={t('week.zone2Done')}
            value={zone ? `${zone.minutes} min` : '—'}
            {...(zone?.planned ? { note: t('week.ofPlanned', { planned: zone.planned }) } : {})}
          />
          <StatTile
            label={t('week.sessionsDone')}
            value={`${doneCount}/${planned.length}`}
            note={t('week.sessionsNote', { done: doneCount, total: planned.length })}
          />
        </View>
      </ScrollView>
    </View>
  );
}

/** Hours between the two strength days, for the „A → B razmak 72 h" banner. */
function gapHours(strengthIds: readonly string[], mapping: Record<string, Weekday>): number {
  const days = strengthIds
    .map((s) => mapping[s])
    .filter((d): d is Weekday => !!d)
    .map((d) => WEEKDAYS.indexOf(d))
    .sort((a, b) => a - b);
  if (days.length < 2) return 0;
  const gaps = days.map((d, i) =>
    i + 1 < days.length ? (days[i + 1] as number) - d : (days[0] as number) + 7 - d,
  );
  return Math.min(...gaps) * 24;
}
