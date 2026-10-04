import { Chip, ListRow, Skeleton, Steps, Text, TopNav } from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { athletes, programs } from '../../../src/api/endpoints';
import { keys, staleness } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';

/**
 * B4 — the published templates, one card each: name and length, what a week looks like, the
 * equipment it needs. A chip in the athlete's colour of trouble names the machine the gym does
 * not have, so the choice is made with open eyes rather than discovered in week one.
 */
export default function PlansRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId } = useSession();

  const list = useQuery({
    queryKey: keys.programs,
    queryFn: programs.list,
    staleTime: staleness.content,
  });
  const athlete = useQuery({
    queryKey: keys.athlete(athleteId ?? ''),
    queryFn: () => athletes.get(athleteId ?? ''),
    enabled: !!athleteId,
  });
  const owned = new Set(athlete.data?.profile.equipment ?? []);

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('plan.listTitle')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <Text variant="title">{t('plan.listHeading')}</Text>
        <Steps
          items={[
            { label: t('plan.stage.profile'), state: 'done' },
            { label: t('plan.stage.assessment'), state: 'done' },
            { label: t('plan.stage.plan'), state: 'current' },
            { label: t('plan.stage.start'), state: 'pending' },
          ]}
        />

        {list.isPending ? (
          <>
            <Skeleton height={220} />
            <Skeleton height={220} />
          </>
        ) : null}
        {list.isError ? <Text variant="bodySm">{t('today.noServer')}</Text> : null}

        {list.data?.programs.map((p) => {
          const missing = p.requiredEquipment.filter((e) => !owned.has(e as never));
          return (
            <View key={p.id} className="gap-3 rounded-xl bg-surface p-4">
              <Text variant="subheading">
                {t('plan.cardTitle', { name: p.name, weeks: p.weeks })}
              </Text>
              {p.description ? <Text variant="bodySm">{p.description}</Text> : null}
              <View className="flex-row flex-wrap gap-2">
                {p.requiredEquipment.map((e) => (
                  <Chip
                    key={e}
                    tone="neutral"
                    label={t(`profile.gear.${e}`, { defaultValue: e })}
                  />
                ))}
                {missing.map((e) => (
                  <Chip
                    key={`m-${e}`}
                    tone="danger"
                    selected
                    label={t('plan.missingGear', {
                      gear: t(`profile.gear.${e}`, { defaultValue: e }),
                    })}
                  />
                ))}
              </View>
              <ListRow
                title={t('plan.view')}
                trailing="chevron"
                onPress={() => router.push(`/podesavanje/plan/${p.id}`)}
              />
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
