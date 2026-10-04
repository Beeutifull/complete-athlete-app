import {
  Button,
  ListRow,
  SectionHeader,
  Skeleton,
  StatTile,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assignments, programs, workouts } from '../src/api/endpoints';
import { keys, staleness } from '../src/api/queries';
import { useSession } from '../src/auth/session';
import { WEEKDAYS, type Weekday } from '../src/plan/schedule';
import type { TodayData } from '../src/screens/today';

/**
 * E2 — the active plan: when it started, where it is, the schedule, and what a newer assessment
 * would change. Parameters are frozen on purpose: the server only reports the difference until
 * the athlete confirms, and nothing changes quietly.
 */
export default function ActivePlanRoute() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId } = useSession();
  const id = athleteId ?? '';
  const locale = i18n.language === 'en' ? 'en-GB' : 'sr-Latn-RS';

  const active = useQuery({
    queryKey: keys.assignment(id),
    queryFn: () => assignments.active(id),
    enabled: !!athleteId,
    retry: false,
  });
  const template = useQuery({
    queryKey: [...keys.program(active.data?.templateId ?? ''), 'full'],
    queryFn: () => programs.get(active.data?.templateId ?? '', true),
    enabled: !!active.data?.templateId,
    staleTime: staleness.content,
  });
  const day = useQuery({
    queryKey: keys.today(id),
    queryFn: () => workouts.today(id),
    enabled: !!athleteId,
    staleTime: staleness.today,
    retry: false,
  });
  const preview = useQuery({
    queryKey: [...keys.assignment(id), 'reparameterize'],
    queryFn: () => assignments.reparameterize(id, false),
    enabled: !!athleteId && !!active.data,
    retry: false,
  });
  const apply = useMutation({
    mutationFn: () => assignments.reparameterize(id, true),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.athlete(id) }),
  });

  const a = active.data;
  const today = day.data as TodayData | undefined;
  const training = template.data?.body?.blocks.find((b) => b.type === 'TRAINING');
  const sessionName = (sid: string) =>
    training?.sessions.find((s) => s.meta.id === sid)?.meta.name ??
    t(`session.${sid}`, { defaultValue: sid });
  const dayName = (d: Weekday) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, 8, 21 + WEEKDAYS.indexOf(d))),
    );
  const startText = a
    ? `${Number(a.startDate.slice(8, 10))}. ${Number(a.startDate.slice(5, 7))}. ${a.startDate.slice(0, 4)}`
    : '—';
  const order = template.data?.body?.scheduling.order ?? Object.keys(a?.dayMapping ?? {});
  const changes = preview.data?.changes ?? [];

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={
          template.data
            ? t('plan.cardTitle', { name: template.data.name, weeks: template.data.weeks })
            : t('me.activePlan')
        }
        onBack={() => router.back()}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24, gap: 16 }}
      >
        {active.isPending ? <Skeleton height={116} /> : null}
        {a ? (
          <View className="flex-row gap-3">
            <StatTile
              label={t('activePlan.start')}
              value={startText}
              note={dayName(
                WEEKDAYS[(new Date(`${a.startDate}T00:00:00Z`).getUTCDay() + 6) % 7] ?? 'MON',
              ).toLowerCase()}
            />
            <StatTile
              label={t('activePlan.now')}
              value={
                today ? t('today.week', { index: today.week.index }) : t('activePlan.notStarted')
              }
              {...(today
                ? {
                    note: `${today.week.blockId} · ${t(`phase.${today.session?.phase ?? 'PROGRESSION'}`, { defaultValue: '' })}`,
                  }
                : {})}
            />
          </View>
        ) : null}

        <SectionHeader title={t('plan.schedule')} meta={t('activePlan.movable')} />
        <View>
          {order
            .filter((sid) => a?.dayMapping[sid])
            .map((sid) => (
              <ListRow
                key={sid}
                title={`${sid} · ${sessionName(sid)}`}
                meta={dayName(a?.dayMapping[sid] as Weekday).toLowerCase()}
                trailing="chevron"
                onPress={() => router.push('/nedelja')}
              />
            ))}
        </View>

        <SectionHeader
          title={t('activePlan.afterAssessment')}
          meta={t('activePlan.whatWouldChange')}
        />
        {preview.isPending ? <Skeleton height={120} /> : null}
        {preview.isError ? <Text variant="bodySm">{t('activePlan.noNewAssessment')}</Text> : null}
        {preview.isSuccess && changes.length === 0 ? (
          <Text variant="bodySm">{t('activePlan.nothingToChange')}</Text>
        ) : null}
        {changes.length > 0 ? (
          <View className="rounded-xl bg-surface px-4 py-2">
            {changes.map((c) => (
              <View key={c.field} className="flex-row items-center gap-2 py-2.5">
                <Text variant="bodySm" className="flex-1">
                  {c.field}
                </Text>
                <Text variant="bodySm">{c.from ?? '—'}</Text>
                <Text variant="bodySm">→</Text>
                <Text variant="label">{c.to ?? '—'}</Text>
              </View>
            ))}
          </View>
        ) : null}
        <Text variant="caption">{t('activePlan.frozen')}</Text>
        {changes.length > 0 ? (
          <>
            <Button
              label={t('activePlan.apply')}
              icon="forward"
              loading={apply.isPending}
              onPress={() => apply.mutate()}
            />
            <Button
              label={t('activePlan.keep')}
              variant="secondary"
              onPress={() => router.back()}
            />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
