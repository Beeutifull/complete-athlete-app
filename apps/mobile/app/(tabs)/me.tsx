import { ListRow, SectionHeader, Text } from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assignments, athletes, programs, workouts } from '../../src/api/endpoints';
import { keys, staleness } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import type { TodayData } from '../../src/screens/today';

/** E0 — who, where in the plan, and the doors to everything that is about the body or the account. */
export default function MeScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { athleteId } = useSession();
  const id = athleteId ?? '';

  const athlete = useQuery({
    queryKey: keys.athlete(id),
    queryFn: () => athletes.get(id),
    enabled: !!athleteId,
  });
  const active = useQuery({
    queryKey: keys.assignment(id),
    queryFn: () => assignments.active(id),
    enabled: !!athleteId,
    retry: false,
  });
  const day = useQuery({
    queryKey: keys.today(id),
    queryFn: () => workouts.today(id),
    enabled: !!athleteId,
    staleTime: staleness.today,
    retry: false,
  });
  const template = useQuery({
    queryKey: keys.program(active.data?.templateId ?? ''),
    queryFn: () => programs.get(active.data?.templateId ?? ''),
    enabled: !!active.data?.templateId,
    staleTime: staleness.content,
  });

  const a = athlete.data;
  const today = day.data as TodayData | undefined;
  const status = active.data?.parameterValues.trainingStatus;
  const restriction = a?.profile.restrictions[0];
  const line = [
    status ? t(`assessment.result.status.${status}`).toLowerCase() : null,
    restriction ? t(`profile.restriction.${restriction}`, { defaultValue: restriction }) : null,
    today && template.data
      ? t('me.weekOf', { week: today.week.index, total: template.data.weeks })
      : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const gates = today?.gates ?? [];
  const open = gates.filter((g) => g.open).length;
  const pending = today?.painQuestions.length ?? 0;

  return (
    <View className="flex-1 bg-bg">
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120, gap: 16 }}
      >
        <Text variant="title">{t('nav.me')}</Text>
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-pill bg-surface">
            <Text variant="subheading">{(a?.displayName ?? '?').charAt(0).toUpperCase()}</Text>
          </View>
          <View className="flex-1">
            <Text variant="subheading">{a?.displayName ?? ''}</Text>
            {line ? <Text variant="bodySm">{line}</Text> : null}
          </View>
        </View>

        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">
            {pending > 0 ? t('me.readinessPending') : t('me.readinessCalm')}
          </Text>
          <Text variant="bodySm">
            {gates.length
              ? t('me.readinessBody', { open, total: gates.length })
              : t('me.readinessNoPlan')}
            {pending > 0 ? ` ${t('me.painWaiting')}` : ` ${t('me.noRedFlags')}`}
          </Text>
        </View>

        <SectionHeader title={t('me.kneeAndPlan')} />
        <View>
          <ListRow
            title={t('progress.readiness')}
            meta={t('me.readinessMeta')}
            trailing="chevron"
            onPress={() => router.push('/spremnost')}
          />
          <ListRow
            title={t('progress.physio')}
            meta={t('progress.physioMeta')}
            trailing="chevron"
            onPress={() => router.push('/fizio')}
          />
          <ListRow
            title={t('me.activePlan')}
            meta={
              template.data && today
                ? `${template.data.name} · ${t('today.week', { index: today.week.index })}`
                : t('me.noActivePlan')
            }
            trailing="chevron"
            onPress={() => router.push(active.data ? '/plan-aktivan' : '/podesavanje/plan')}
          />
          <ListRow
            title={t('me.profile')}
            meta={[
              restriction
                ? t(`profile.restriction.${restriction}`, { defaultValue: restriction })
                : null,
              t('me.gear'),
              t('me.clearances'),
            ]
              .filter(Boolean)
              .join(' · ')}
            trailing="chevron"
            onPress={() => router.push('/podesavanje/profil')}
          />
        </View>

        <SectionHeader title={t('me.account')} />
        <View>
          <ListRow
            title={t('me.settings')}
            meta={t('me.settingsMeta')}
            trailing="chevron"
            onPress={() => router.push('/podesavanja')}
          />
          <ListRow
            title={t('me.password')}
            trailing="chevron"
            onPress={() => router.push('/lozinka')}
          />
          <ListRow
            title={t('me.exportDelete')}
            meta={t('me.exportMeta')}
            trailing="chevron"
            onPress={() => router.push('/izvoz')}
          />
        </View>
      </ScrollView>
    </View>
  );
}
