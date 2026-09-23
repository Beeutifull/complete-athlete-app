import {
  formatKg,
  formatRpe,
  ListRow,
  SectionHeader,
  Skeleton,
  StatTile,
  TopNav,
} from '@complete-athlete/ui';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { progress, workouts } from '../../../src/api/endpoints';
import { keys, staleness } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';
import { exerciseNames } from '../../../src/content/exercises';
import { addDays, todayIn, weekdayShort } from '../../../src/lib/dates';

/**
 * D4 — one exercise through time: last time, e1RM now and eight weeks ago, then the last ten
 * sessions that held it. There is no history endpoint yet, so the list is read from the last
 * completed workouts one by one; ten is the most this screen will ask for.
 */
export default function ExerciseHistoryRoute() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId, timezone } = useSession();
  const id = athleteId ?? '';
  const today = todayIn(timezone);
  const lang = i18n.language === 'en' ? 'en' : 'sr';

  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    staleTime: staleness.content,
  });
  const name = names.data?.[exerciseId ?? '']?.[lang] ?? exerciseId ?? '';
  const prog = useQuery({
    queryKey: keys.progress(id),
    queryFn: () => progress.get(id),
    enabled: !!athleteId,
    staleTime: staleness.progress,
  });
  const series = prog.data?.strength.find((s) => s.exerciseId === exerciseId)?.points ?? [];
  const now = series.at(-1);
  const eightWeeksAgo = addDays(today, -56);
  const then = [...series].reverse().find((p) => p.date <= eightWeeksAgo) ?? series[0];

  const list = useQuery({
    queryKey: [...keys.sessions(id), 'recent'],
    queryFn: () => workouts.list(id, { from: addDays(today, -120), to: today }),
    enabled: !!athleteId,
    staleTime: staleness.history,
  });
  const recent = (list.data?.items ?? [])
    .filter((w) => w.status === 'COMPLETED' || w.status === 'ABANDONED')
    .sort((a, b) => (a.plannedOn < b.plannedOn ? 1 : -1))
    .slice(0, 10);
  const details = useQueries({
    queries: recent.map((w) => ({
      queryKey: [...keys.workout(w.id), 'detail'],
      queryFn: () => workouts.detail(w.id),
      staleTime: staleness.history,
    })),
  });
  const rows = details
    .map((q, i) => ({
      w: recent[i],
      sets: (q.data?.sets ?? []).filter(
        (s) => (s.exerciseId === exerciseId || s.plannedExerciseId === exerciseId) && s.completed,
      ),
    }))
    .filter((x) => x.w && x.sets.length > 0);
  const lastRow = rows[0];
  const lastSet = lastRow?.sets.at(-1);

  const dateLabel = (iso: string) =>
    `${weekdayShort(iso, lang)} ${Number(iso.slice(8, 10))}. ${Number(iso.slice(5, 7))}.`;

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={name} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 16 }}
      >
        <StatTile
          label={t('history.lastTime')}
          value={
            lastSet
              ? `${lastSet.actualKg !== null ? formatKg(lastSet.actualKg) : '—'} × ${lastSet.actualReps ?? '—'}`
              : '—'
          }
          {...(lastSet && lastRow?.w
            ? {
                note: `${lastSet.rpe !== null ? `RPE ${formatRpe(lastSet.rpe)} · ` : ''}${dateLabel(lastRow.w.plannedOn)}`,
              }
            : { note: t('history.none') })}
        />
        <View className="flex-row gap-3">
          <StatTile
            label={t('history.e1rmNow')}
            value={now ? `${now.e1rm} kg` : '—'}
            {...(now ? { note: t('history.fromDate', { date: dateLabel(now.date) }) } : {})}
          />
          <StatTile
            label={t('history.e1rmThen')}
            value={then ? `${then.e1rm} kg` : '—'}
            {...(now && then && then !== now
              ? {
                  note: `${now.e1rm >= then.e1rm ? '+' : ''}${Math.round(((now.e1rm - then.e1rm) / then.e1rm) * 100)} %`,
                }
              : {})}
          />
        </View>

        <View>
          <SectionHeader title={t('history.lastTen')} meta={t('history.newestFirst')} />
          {details.some((q) => q.isPending) ? <Skeleton height={150} /> : null}
          {rows.map(({ w, sets }) => {
            const top = sets.reduce(
              (a, b) => ((b.actualKg ?? 0) > (a.actualKg ?? 0) ? b : a),
              sets[0] as (typeof sets)[number],
            );
            const swapped = sets.some(
              (s) => s.plannedExerciseId && s.plannedExerciseId !== s.exerciseId,
            );
            return (
              <ListRow
                key={w?.id}
                title={w ? dateLabel(w.plannedOn) : ''}
                meta={
                  swapped
                    ? t('history.swapped', {
                        name: names.data?.[top.exerciseId]?.[lang] ?? top.exerciseId,
                      })
                    : `${sets.length} × ${top.actualReps ?? '—'}${top.rpe !== null ? ` · RPE ${formatRpe(top.rpe)}` : ''}`
                }
                value={top.actualKg !== null ? `${formatKg(top.actualKg)} kg` : '—'}
                trailing="chevron"
                onPress={() => w && router.push(`/dnevnik/${w.id}`)}
              />
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
