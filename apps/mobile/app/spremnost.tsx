import { Chip, ImageHero, ListRow, SectionHeader, Text } from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { athletes, workouts } from '../src/api/endpoints';
import { keys, staleness } from '../src/api/queries';
import { useSession } from '../src/auth/session';
import { screenImage } from '../src/images';
import type { TodayData } from '../src/screens/today';

/**
 * D6 — readiness: what stands between the athlete and the parts of the plan still closed. Pain
 * flags, red flags, gates with the reason they are shut, clearances with who wrote them.
 */
export default function ReadinessRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId } = useSession();
  const id = athleteId ?? '';

  const day = useQuery({
    queryKey: keys.today(id),
    queryFn: () => workouts.today(id),
    enabled: !!athleteId,
    staleTime: staleness.today,
    retry: false,
  });
  const athlete = useQuery({
    queryKey: keys.athlete(id),
    queryFn: () => athletes.get(id),
    enabled: !!athleteId,
  });
  const data = day.data as TodayData | undefined;
  const gates = data?.gates ?? [];
  const open = gates.filter((g) => g.open).length;
  const profile = athlete.data?.profile;
  const restrictions = profile?.restrictions ?? [];
  const clearance = profile?.clinicianClearance ?? [];
  const trail = (profile?.clearanceTrail ?? {}) as Record<string, { at: string; source: string }>;
  const knee = restrictions.find((r) => r.startsWith('acl'));

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      bounces={false}
    >
      <ImageHero
        source={screenImage('gates')}
        height={300}
        insetTop={insets.top}
        eyebrow={t('readiness.eyebrow')}
        eyebrowAs="plain"
        title={t('readiness.title')}
        titleSize="title"
        onBack={() => router.back()}
        scrim={1}
      />
      <View className="-mt-6 gap-2 rounded-t-[28px] bg-bg px-gutter pt-5">
        <SectionHeader
          title={t('readiness.knee')}
          meta={
            knee
              ? t(`profile.restriction.${knee}`, { defaultValue: knee })
              : t('readiness.noRestriction')
          }
        />
        <View className="flex-row flex-wrap gap-2">
          {data && data.painQuestions.length > 0 ? (
            data.painQuestions.map((q) => (
              <Chip
                key={q.joint}
                tone="accent"
                selected
                label={`${t(`pain.joints.${q.joint}`, { defaultValue: q.joint })} · ${t('readiness.awaitingAnswer')}`}
              />
            ))
          ) : (
            <Chip tone="neutral" label={t('readiness.noFlags')} />
          )}
        </View>

        <SectionHeader title={t('readiness.redFlags')} meta={t('readiness.none')} />
        <Text variant="bodySm">{t('readiness.redFlagsNote')}</Text>

        <SectionHeader
          title={t('today.gates')}
          meta={
            gates.length
              ? t('today.gatesOpen', { open, total: gates.length })
              : t('readiness.noPlan')
          }
        />
        <View>
          {gates.map((g) => (
            <ListRow
              key={g.id}
              title={t(`gate.${g.id}`, { defaultValue: g.id })}
              meta={g.reason}
              value={g.open ? '✓' : t('readiness.closed')}
              trailing="none"
            />
          ))}
        </View>

        <SectionHeader
          title={t('profile.clearance')}
          meta={t('readiness.recorded', { n: clearance.length })}
        />
        <View>
          {['running', 'jumping', 'strength'].map((c) => {
            const has = clearance.includes(c);
            const tr = trail[c];
            return (
              <ListRow
                key={c}
                title={t(`profile.cleared.${c}`, { defaultValue: c })}
                meta={
                  has
                    ? t('readiness.clearedOn', {
                        date: tr?.at
                          ? `${Number(tr.at.slice(8, 10))}. ${Number(tr.at.slice(5, 7))}.`
                          : '',
                        source:
                          tr?.source === 'CLINICIAN'
                            ? t('readiness.clinician')
                            : t('readiness.self'),
                      })
                    : t('readiness.none')
                }
                value={has ? '✓' : ''}
                trailing="chevron"
                onPress={() => router.push('/podesavanje/profil')}
              />
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
