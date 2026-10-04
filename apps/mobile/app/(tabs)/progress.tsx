import { Bars, ListRow, MetricTile, Skeleton, Sparkline, Text } from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assessments, progress, workouts } from '../../src/api/endpoints';
import { keys, staleness } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import { exerciseNames } from '../../src/content/exercises';
import type { TodayData } from '../../src/screens/today';

/**
 * D1 — progress as shapes, not grades: four tiles with the numbers that matter this week, an
 * e1RM line per exercise (a dot per session), Zone 2 minutes per plan week, ladder levels.
 * Every number carries where it came from.
 */
export default function ProgressScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { athleteId } = useSession();
  const id = athleteId ?? '';

  const prog = useQuery({
    queryKey: keys.progress(id),
    queryFn: () => progress.get(id),
    enabled: !!athleteId,
    staleTime: staleness.progress,
  });
  const day = useQuery({
    queryKey: keys.today(id),
    queryFn: () => workouts.today(id),
    enabled: !!athleteId,
    staleTime: staleness.today,
    retry: false,
  });
  const latest = useQuery({
    queryKey: [...keys.athlete(id), 'assessment', 'latest'],
    queryFn: () => assessments.latest(id),
    enabled: !!athleteId,
    retry: false,
  });
  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    enabled: !!athleteId,
    staleTime: staleness.content,
  });
  const name = (exId: string) => names.data?.[exId]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? exId;

  const today = day.data as TodayData | undefined;
  const p = prog.data;
  const weightKg = (latest.data as { body?: { weightKg?: number } } | undefined)?.body?.weightKg;
  const squat = p?.strength.find((s) => s.exerciseId === 'back_squat') ?? p?.strength[0];
  const first = squat?.points[0]?.e1rm;
  const last = squat?.points.at(-1)?.e1rm;
  const pct = first && last ? Math.round(((last - first) / first) * 100) : undefined;
  const zoneWeek = p?.zone2.find((z) => z.week === today?.week.index) ?? p?.zone2.at(-1);
  const pull = p?.skills.find((s) => s.skillId === 'pull_up') ?? p?.skills[0];
  const fmt = (n: number) =>
    n.toLocaleString(i18n.language === 'en' ? 'en-GB' : 'sr-RS', { maximumFractionDigits: 2 });

  return (
    <View className="flex-1 bg-bg">
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120, gap: 20 }}
      >
        <View className="gap-1">
          <Text variant="title">{t('nav.progress')}</Text>
          {today ? (
            <Text variant="bodySm">
              {t('progress.weekLine', {
                week: today.week.index,
                phase: t(`phase.${today.session?.phase ?? 'PROGRESSION'}`, { defaultValue: '' }),
              })}
            </Text>
          ) : null}
        </View>

        {prog.isPending ? <Skeleton height={308} /> : null}

        {p ? (
          <View className="gap-3">
            <View className="flex-row gap-3">
              <MetricTile
                tone="accent"
                icon="barbell"
                label={t('progress.e1rm', { name: squat ? name(squat.exerciseId) : '—' })}
                value={last !== undefined ? String(last) : '—'}
                unit="kg"
                {...(pct !== undefined
                  ? { note: t('progress.sinceAssessment', { pct: `${pct >= 0 ? '+' : ''}${pct}` }) }
                  : {})}
              />
              <MetricTile
                tone="info"
                icon="strength"
                label={t('progress.relative')}
                value={last && weightKg ? fmt(last / weightKg) : '—'}
                unit={t('progress.timesMass')}
                note={t('progress.relativeNote')}
              />
            </View>
            <View className="flex-row gap-3">
              <MetricTile
                tone="dark"
                icon="cardio"
                label={t('progress.zone2Week')}
                value={zoneWeek ? String(zoneWeek.minutes) : '—'}
                unit="min"
                {...(zoneWeek?.planned
                  ? { note: t('progress.ofPlanned', { planned: zoneWeek.planned }) }
                  : {})}
              />
              <MetricTile
                tone="success"
                icon="pull_up_bar"
                label={t('progress.ladder', {
                  name: pull
                    ? t(`assessment.skill.${pull.skillId}`, { defaultValue: pull.skillId })
                    : '—',
                })}
                value={pull ? String(pull.level) : '—'}
                unit={t('assessment.result.level')}
                {...(pull
                  ? { note: t('progress.sessionsOnLevel', { count: pull.sessionsOnLevel }) }
                  : {})}
              />
            </View>
          </View>
        ) : null}

        {p && p.strength.length > 0 ? (
          <View className="gap-2">
            <Text variant="label">{t('progress.e1rmOverTime')}</Text>
            {p.strength.map((s) => {
              const lastPoint = s.points.at(-1);
              return (
                <ListRowLike
                  key={s.exerciseId}
                  onPress={() => router.push(`/dnevnik/vezba/${s.exerciseId}`)}
                >
                  <View className="flex-1 gap-0.5">
                    <Text variant="label">{name(s.exerciseId)}</Text>
                    <Text variant="heading" tabular>
                      {lastPoint ? `${lastPoint.e1rm} kg` : '—'}
                    </Text>
                    {lastPoint?.relative ? (
                      <Text variant="bodySm">{`${fmt(lastPoint.relative)} ${t('progress.timesMass')}`}</Text>
                    ) : null}
                  </View>
                  <Sparkline values={s.points.map((x) => x.e1rm)} />
                </ListRowLike>
              );
            })}
          </View>
        ) : null}

        {p && p.zone2.length > 0 ? (
          <View className="gap-2">
            <Text variant="label">{t('progress.zone2PerWeek')}</Text>
            <View className="rounded-xl bg-surface p-4">
              <Bars
                items={p.zone2.slice(-6).map((z) => ({
                  value: z.minutes,
                  ...(z.planned ? { max: z.planned } : {}),
                  label: `N${z.week}`,
                }))}
              />
            </View>
          </View>
        ) : null}

        {p && p.skills.length > 0 ? (
          <View className="gap-2">
            <Text variant="label">{t('progress.ladders')}</Text>
            <View>
              {p.skills.map((s) => (
                <ListRow
                  key={s.skillId}
                  title={t(`assessment.skill.${s.skillId}`, { defaultValue: s.skillId })}
                  meta={t('progress.sessionsOnLevel', { count: s.sessionsOnLevel })}
                  value={
                    t('assessment.result.levelOf', { level: s.level, max: 5 }).split(' od ')[0] ??
                    ''
                  }
                  trailing="none"
                />
              ))}
            </View>
          </View>
        ) : null}

        <View className="gap-2">
          <ListRow
            title={t('progress.diary')}
            meta={t('progress.diaryMeta')}
            icon="calendar"
            tone="blue"
            trailing="chevron"
            onPress={() => router.push('/dnevnik')}
          />
          <ListRow
            title={t('progress.readiness')}
            meta={t('progress.readinessMeta')}
            icon="locked"
            tone="neutral"
            trailing="chevron"
            onPress={() => router.push('/spremnost')}
          />
          <ListRow
            title={t('progress.physio')}
            meta={t('progress.physioMeta')}
            icon="export"
            tone="neutral"
            trailing="chevron"
            onPress={() => router.push('/fizio')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function ListRowLike({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-xl bg-surface p-4 active:opacity-80"
    >
      {children}
    </Pressable>
  );
}
