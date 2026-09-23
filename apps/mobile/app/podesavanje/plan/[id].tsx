import { Button, ListRow, Skeleton, Text, TopNav } from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { programs } from '../../../src/api/endpoints';
import { keys, staleness } from '../../../src/api/queries';
import { exerciseNames } from '../../../src/content/exercises';

/**
 * B5 — what the plan asks and when, before the athlete commits to twelve weeks: the blocks with
 * their RPE ceiling, the sessions of a week with what is in them and how long, and the gates —
 * which parts open from history, which wait for a clinician.
 */
export default function PlanRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const program = useQuery({
    queryKey: [...keys.program(id ?? ''), 'full'],
    queryFn: () => programs.get(id ?? '', true),
    enabled: !!id,
    staleTime: staleness.content,
  });
  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    staleTime: staleness.content,
  });
  const name = (exerciseId: string) =>
    names.data?.[exerciseId]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? exerciseId;

  const p = program.data;
  const body = p?.body;
  const training = body?.blocks.find((b) => b.type === 'TRAINING');

  // Week ranges: blocks are consecutive, so each starts where the previous one ended.
  let week = 1;
  let trainingIndex = 0;
  const blocks = (body?.blocks ?? []).map((b) => {
    const from = week;
    week += b.meta.weeks;
    if (b.type === 'TRAINING') trainingIndex += 1;
    const cap = b.weeks.find((w) => w.rpeCap !== undefined)?.rpeCap;
    return {
      id: b.meta.id,
      name: b.meta.name,
      type: b.type,
      n: trainingIndex,
      from,
      to: week - 1,
      cap,
    };
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={p ? t('plan.cardTitle', { name: p.name, weeks: p.weeks }) : ''}
        onBack={() => router.back()}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <Text variant="title" className="text-center">
          {t('plan.detailHeading')}
        </Text>
        {p ? (
          <Text variant="bodySm" className="text-center">
            {t('plan.detailIntro', { weeks: p.weeks })}
          </Text>
        ) : null}

        {program.isPending ? <Skeleton height={300} /> : null}

        {blocks.length > 0 ? (
          <View className="gap-2">
            <Text variant="label">{t('plan.blocks')}</Text>
            <View>
              {blocks.map((b) => (
                <ListRow
                  key={b.id}
                  title={
                    b.type === 'ASSESSMENT'
                      ? t('plan.assessmentWeek', { week: b.from })
                      : t('plan.block', { n: b.n, from: b.from, to: b.to })
                  }
                  meta={b.name}
                  {...(b.cap !== undefined
                    ? { value: t('plan.rpeCap', { cap: String(b.cap).replace('.', ',') }) }
                    : {})}
                  trailing="none"
                />
              ))}
            </View>
          </View>
        ) : null}

        {training ? (
          <View className="gap-2">
            <Text variant="label">{t('plan.sessions')}</Text>
            <View>
              {training.sessions.map((s) => {
                const mains = s.sections
                  .filter((sec) =>
                    ['MAIN_STRENGTH', 'SKILL', 'ZONE_2', 'CALISTHENICS', 'MOBILITY'].includes(
                      sec.type,
                    ),
                  )
                  .flatMap((sec) => sec.slots ?? [])
                  .map((slot) => name(slot.exerciseId))
                  .slice(0, 3);
                return (
                  <ListRow
                    key={s.meta.id}
                    title={`${s.meta.id} · ${s.meta.name}`}
                    meta={mains.join(', ')}
                    value={t('plan.minutes', { min: s.meta.targetMinutes })}
                    trailing="none"
                  />
                );
              })}
            </View>
          </View>
        ) : null}

        {body?.gates?.length ? (
          <View className="gap-2 rounded-xl bg-surface p-4">
            <Text variant="subheading">{t('plan.gates')}</Text>
            <Text variant="bodySm">
              {body.gates
                .map((g) =>
                  t('plan.gateLine', {
                    name: t(`gate.${g.id}`, { defaultValue: g.id }),
                    week: g.notBeforeWeek,
                  }),
                )
                .join(' ')}{' '}
              {t('plan.gatesClinician')}
            </Text>
          </View>
        ) : null}

        {p ? (
          <Button
            label={t('plan.start')}
            icon="forward"
            onPress={() =>
              router.push({ pathname: '/podesavanje/plan/pocetak', params: { id: p.id } })
            }
          />
        ) : null}
      </ScrollView>
    </View>
  );
}
