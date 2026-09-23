import {
  Button,
  Chip,
  EmptyState,
  ImageHero,
  ListRow,
  SectionHeader,
  Skeleton,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assignments, workouts } from '../../src/api/endpoints';
import { keys, staleness } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import { screenImage } from '../../src/images';
import { addDays, todayIn, weekdayShort } from '../../src/lib/dates';

/**
 * D2 — the diary: every workout, finished or not. Abandoned and missed ones stay visible, not
 * hidden — the record is the record. A chip row filters by session letter or this month.
 */
const LETTERS = ['A', 'Z', 'W', 'B', 'R', 'C'] as const;

export default function DiaryRoute() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId, timezone } = useSession();
  const id = athleteId ?? '';
  const today = todayIn(timezone);
  const lang = i18n.language === 'en' ? 'en' : 'sr';
  const [filter, setFilter] = useState<string>('all');

  const active = useQuery({
    queryKey: keys.assignment(id),
    queryFn: () => assignments.active(id),
    enabled: !!athleteId,
    retry: false,
  });
  const from = active.data?.startDate ?? addDays(today, -90);
  const list = useQuery({
    queryKey: [...keys.sessions(id), 'diary', from, today],
    queryFn: () => workouts.list(id, { from, to: today }),
    enabled: !!athleteId,
    staleTime: staleness.history,
  });

  const items = (list.data?.items ?? [])
    .filter((w) => w.plannedOn <= today)
    .filter((w) =>
      filter === 'all'
        ? true
        : filter === 'month'
          ? w.plannedOn.slice(0, 7) === today.slice(0, 7)
          : w.sessionId === filter,
    )
    .sort((a, b) => (a.plannedOn < b.plannedOn ? 1 : -1));
  const weekAgo = addDays(today, -7);
  const thisWeek = items.filter((w) => w.plannedOn > weekAgo);
  const earlier = items.filter((w) => w.plannedOn <= weekAgo);

  const status = (s: string) => t(`diary.status.${s}`, { defaultValue: s.toLowerCase() });
  const value = (w: {
    status: string;
    loggedSets: number;
    tonnageKg: number | null;
    cardioMinutes: number;
    sessionId: string;
  }) => {
    if (w.status !== 'COMPLETED' && w.status !== 'ABANDONED') return '—';
    if (w.cardioMinutes > 0 && w.loggedSets === 0) return `${w.cardioMinutes} min · Z2`;
    if (w.tonnageKg && w.status === 'COMPLETED')
      return `${Math.round(w.tonnageKg).toLocaleString('sr-RS')} kg`;
    return t('diary.sets', { n: w.loggedSets });
  };
  const dateLabel = (iso: string) =>
    `${weekdayShort(iso, lang)} ${Number(iso.slice(8, 10))}. ${Number(iso.slice(5, 7))}.`;
  const row = (w: (typeof items)[number]) => (
    <ListRow
      key={w.id}
      title={`${w.sessionId} · ${t(`session.${w.sessionId}`, { defaultValue: w.sessionId })}`}
      meta={`${dateLabel(w.plannedOn)} · ${status(w.status)}`}
      value={value(w)}
      trailing="chevron"
      onPress={() => router.push(`/dnevnik/${w.id}`)}
    />
  );

  const empty = list.isSuccess && (list.data?.items.length ?? 0) === 0;

  if (empty) {
    const start = active.data?.startDate;
    return (
      <ScrollView
        className="flex-1 bg-bg"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        bounces={false}
      >
        <ImageHero
          source={screenImage('emptyHistory')}
          height={400}
          insetTop={insets.top}
          eyebrow={t('diary.title').toUpperCase()}
          eyebrowAs="plain"
          title={t('diary.emptyTitle')}
          titleSize="title"
          onBack={() => router.back()}
          scrim={1}
        />
        <View className="-mt-6 gap-4 rounded-t-[28px] bg-bg px-gutter pt-6">
          <EmptyState
            icon="calendar"
            title={
              start
                ? t('diary.firstOn', {
                    date: `${Number(start.slice(8, 10))}. ${Number(start.slice(5, 7))}.`,
                  })
                : t('diary.noPlanYet')
            }
            detail={t('diary.emptyDetail')}
          />
          <Button
            label={t('plan.viewPlan')}
            icon="forward"
            onPress={() =>
              router.push(
                active.data ? `/podesavanje/plan/${active.data.templateId}` : '/podesavanje/plan',
              )
            }
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('diary.title')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24, gap: 16 }}
      >
        <View className="flex-row flex-wrap gap-2">
          <Chip
            label={t('diary.all')}
            tone="neutral"
            selected={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          {LETTERS.map((l) => (
            <Chip
              key={l}
              label={l}
              tone="neutral"
              selected={filter === l}
              onPress={() => setFilter(l)}
            />
          ))}
          <Chip
            label={t('diary.thisMonth')}
            tone="neutral"
            selected={filter === 'month'}
            onPress={() => setFilter('month')}
          />
        </View>

        {list.isPending ? <Skeleton height={300} /> : null}

        {thisWeek.length > 0 ? (
          <View>
            <SectionHeader
              title={t('diary.thisWeek')}
              meta={t('diary.doneOf', {
                done: thisWeek.filter((w) => w.status === 'COMPLETED').length,
                total: thisWeek.length,
              })}
            />
            {thisWeek.map(row)}
          </View>
        ) : null}
        {earlier.length > 0 ? (
          <View>
            <SectionHeader
              title={t('diary.earlier')}
              meta={t('diary.count', { n: earlier.length })}
            />
            {earlier.map(row)}
          </View>
        ) : null}
        {list.isSuccess && items.length === 0 ? (
          <Text variant="bodySm">{t('diary.noneForFilter')}</Text>
        ) : null}
        <Text variant="caption" className="text-center">
          {t('diary.footnote')}
        </Text>
      </ScrollView>
    </View>
  );
}
