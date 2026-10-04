import { Button, ImageHero, StatTrio, Text } from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assignments, programs } from '../../../src/api/endpoints';
import { keys, staleness } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';
import { screenImage } from '../../../src/images';

/**
 * B3 · Plan je spreman — the quiet end of the first setup. No celebration: a figure looking at
 * an empty gym, three numbers, one sentence on why the plan starts where it starts.
 */
export default function PlanReadyRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId } = useSession();

  const active = useQuery({
    queryKey: keys.assignment(athleteId ?? ''),
    queryFn: () => assignments.active(athleteId ?? ''),
    enabled: !!athleteId,
  });
  const program = useQuery({
    queryKey: keys.program(active.data?.templateId ?? ''),
    queryFn: () => programs.get(active.data?.templateId ?? ''),
    enabled: !!active.data?.templateId,
    staleTime: staleness.content,
  });

  const a = active.data;
  const perWeek = a ? Object.keys(a.dayMapping).length : 0;
  const status = a?.parameterValues.trainingStatus;
  const startPct = status === 'RETURNING_AFTER_BREAK' || status === 'REHAB_TRANSITION' ? 70 : 80;

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerStyle={{ paddingBottom: insets.bottom + 8 }}
      bounces={false}
    >
      <ImageHero
        source={screenImage('planReady')}
        height={520}
        insetTop={insets.top}
        title={t('plan.readyTitle')}
        titleSize="title"
        meta={program.data ? t('plan.readyMeta', { weeks: program.data.weeks, perWeek }) : ''}
        scrim={1}
      />
      <View className="gap-4 px-gutter pt-6">
        <StatTrio
          items={[
            { value: program.data ? String(program.data.weeks) : '—', label: t('plan.statWeeks') },
            {
              value: perWeek ? t('plan.statPerWeek', { n: perWeek }) : '—',
              label: t('plan.statSessions'),
            },
            { value: `${startPct} %`, label: t('plan.statStart') },
          ]}
        />
        <Text variant="bodySm">
          {status ? t(`plan.readyWhy.${status}`, { pct: startPct }) : ''}
        </Text>
        <Button label={t('plan.viewPlan')} icon="forward" onPress={() => router.replace('/')} />
        <Button
          label={t('plan.resultFirst')}
          variant="secondary"
          onPress={() => router.push('/podesavanje/procena/rezultat')}
        />
      </View>
    </ScrollView>
  );
}
