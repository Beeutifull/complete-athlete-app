import {
  Banner,
  Button,
  Calendar,
  Chip,
  ListRow,
  Skeleton,
  Steps,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assignments, programs } from '../../../src/api/endpoints';
import { keys, staleness } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';
import { addDays, todayIn } from '../../../src/lib/dates';
import {
  type DayMapping,
  firstDay,
  firstWeekDates,
  monthGrid,
  nextDate,
  strengthConflict,
  WEEKDAYS,
  type Weekday,
  weekdayOf,
} from '../../../src/plan/schedule';

/**
 * B6 — when the plan starts. The calendar offers only the weekday the first session sits on
 * (the API refuses anything else); the first week is drawn on it with session letters. Under it
 * every session can be moved to another day, and two strength days closer than 48 h are flagged.
 */
export default function StartRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId, timezone } = useSession();
  const today = todayIn(timezone);
  const locale = i18n.language === 'en' ? 'en-GB' : 'sr-RS';

  const program = useQuery({
    queryKey: [...keys.program(id ?? ''), 'full'],
    queryFn: () => programs.get(id ?? '', true),
    enabled: !!id,
    staleTime: staleness.content,
  });
  const body = program.data?.body;
  const order = body?.scheduling.order ?? [];
  const training = body?.blocks.find((b) => b.type === 'TRAINING');
  const sessionName = (sid: string) =>
    training?.sessions.find((s) => s.meta.id === sid)?.meta.name ?? sid;
  const strengthIds = (training?.sessions ?? [])
    .filter((s) => s.meta.primaryType === 'STRENGTH')
    .map((s) => s.meta.id);
  const minHours = body?.scheduling.minHoursBetweenStrength ?? 48;

  const [mapping, setMapping] = useState<DayMapping | null>(null);
  useEffect(() => {
    if (body && !mapping) setMapping(body.scheduling.defaultDayMapping as DayMapping);
  }, [body, mapping]);

  const first = mapping ? firstDay(order, mapping) : 'MON';
  const [start, setStart] = useState<string | null>(null);
  const startDate =
    start && weekdayOf(start) === first && start >= today ? start : nextDate(today, first);
  const [month, setMonth] = useState(() => ({
    y: Number(today.slice(0, 4)),
    m: Number(today.slice(5, 7)) - 1,
  }));

  const dates = mapping ? firstWeekDates(startDate, mapping) : {};
  const conflict = mapping ? strengthConflict(strengthIds, mapping, minHours) : null;
  const gateFor = (sid: string) =>
    body?.gates?.find((g) => g.unlocks?.description?.includes(sid) || sid === 'C');

  const grid = monthGrid(month.y, month.m);
  const cells: Record<
    string,
    { selectable?: boolean; mark?: string; dot?: boolean; past?: boolean; span?: boolean }
  > = {};
  for (const iso of grid.flat()) {
    if (!iso) continue;
    const past = iso < today;
    const selectable = !past && weekdayOf(iso) === first;
    const inFirstWeek = iso >= startDate && iso < addDays(startDate, 7);
    const mark = Object.entries(dates).find(([, d]) => d === iso)?.[0];
    cells[iso] = {
      selectable,
      past,
      dot: iso === today,
      span: inFirstWeek,
      ...(mark && iso !== startDate ? { mark } : {}),
    };
  }
  const monthTitle = new Date(Date.UTC(month.y, month.m, 1)).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const dayName = (d: Weekday) =>
    new Date(Date.UTC(2026, 8, 21 + WEEKDAYS.indexOf(d))).toLocaleDateString(locale, {
      weekday: 'long',
      timeZone: 'UTC',
    });
  const short = (iso: string) => `${Number(iso.slice(8, 10))}. ${Number(iso.slice(5, 7))}.`;

  const move = (sid: string) => {
    if (!mapping) return;
    const cur = mapping[sid] ?? 'MON';
    const next = WEEKDAYS[(WEEKDAYS.indexOf(cur) + 1) % 7] ?? 'MON';
    setMapping({ ...mapping, [sid]: next });
  };

  const create = useMutation({
    mutationFn: () => {
      if (!athleteId || !program.data || !mapping) throw new Error('not ready');
      return assignments.create(athleteId, {
        templateId: program.data.id,
        templateVersion: program.data.version,
        startDate,
        dayMapping: mapping,
      });
    },
    onSuccess: () => {
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
      router.replace('/podesavanje/plan/spreman');
    },
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('plan.startTitle')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <Text variant="title" className="text-center">
          {t('plan.startHeading')}
        </Text>
        <Steps
          items={[
            { label: t('plan.stage.profile'), state: 'done' },
            { label: t('plan.stage.assessment'), state: 'done' },
            { label: t('plan.stage.plan'), state: 'done' },
            { label: t('plan.stage.start'), state: 'current' },
          ]}
        />
        <Text variant="bodySm" className="text-center">
          {t('plan.startIntro', { day: dayName(first).toLowerCase(), first })}
        </Text>

        {!mapping ? <Skeleton height={400} /> : null}
        {mapping ? (
          <Calendar
            title={monthTitle.charAt(0).toUpperCase() + monthTitle.slice(1)}
            weekdayLabels={t('plan.weekdayLetters').split('')}
            grid={grid}
            cells={cells}
            selected={startDate}
            onSelect={setStart}
            onPrev={
              month.y > Number(today.slice(0, 4)) || month.m > Number(today.slice(5, 7)) - 1
                ? () =>
                    setMonth((m) => (m.m === 0 ? { y: m.y - 1, m: 11 } : { y: m.y, m: m.m - 1 }))
                : undefined
            }
            onNext={() =>
              setMonth((m) => (m.m === 11 ? { y: m.y + 1, m: 0 } : { y: m.y, m: m.m + 1 }))
            }
            legend={[
              {
                color: '#F97316',
                label: t('plan.legendStart', { day: dayName(first).toLowerCase() }),
              },
              { color: '#3B82F6', label: t('plan.legendToday') },
              { color: '#50535B', label: t('plan.legendPast') },
            ]}
          />
        ) : null}

        {mapping ? (
          <View className="gap-2">
            <Text variant="label">{t('plan.schedule')}</Text>
            <View>
              {order
                .filter((sid) => mapping[sid])
                .map((sid) => {
                  const day = mapping[sid] as Weekday;
                  const gate = sid === 'C' ? gateFor(sid) : undefined;
                  return (
                    <ListRow
                      key={sid}
                      title={`${sid} · ${sessionName(sid)}`}
                      meta={
                        gate
                          ? t('plan.lockedUntilGate', { day: dayName(day).toLowerCase() })
                          : dayName(day).toLowerCase()
                      }
                      value={dates[sid] ? short(dates[sid]) : ''}
                      trailing="chevron"
                      onPress={() => move(sid)}
                    />
                  );
                })}
            </View>
          </View>
        ) : null}

        {conflict ? (
          <View className="flex-row items-start gap-2">
            <Chip
              tone="danger"
              selected
              label={t('plan.conflictChip', {
                a: conflict.a,
                b: conflict.b,
                hours: conflict.hours,
              })}
            />
            <Text variant="bodySm" className="flex-1">
              {t('plan.conflictText', { hours: minHours })}
            </Text>
          </View>
        ) : (
          <View className="flex-row items-start gap-2">
            <Chip tone="accent" selected label={t('plan.okChip')} />
            <Text variant="bodySm" className="flex-1">
              {t('plan.okText')}
            </Text>
          </View>
        )}

        {create.isError ? (
          <Banner
            tone="danger"
            title={t('plan.startFailed')}
            detail={(create.error as Error).message}
            action={{ label: t('common.retry'), onPress: () => create.mutate() }}
          />
        ) : null}

        <Button
          label={t('plan.startOn', {
            date: new Date(`${startDate}T00:00:00Z`).toLocaleDateString(locale, {
              day: 'numeric',
              month: 'long',
              timeZone: 'UTC',
            }),
          })}
          icon="forward"
          disabled={!mapping || !!conflict}
          loading={create.isPending}
          onPress={() => create.mutate()}
        />
      </ScrollView>
    </View>
  );
}
