import { Banner, Button, Chip, StatTile, Text, TopNav } from '@complete-athlete/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { workouts } from '../src/api/endpoints';
import { keys } from '../src/api/queries';
import { useSession } from '../src/auth/session';
import type { TodayData } from '../src/screens/today';

/**
 * C15 — the easy week the app proposes. The signals that raised it, the fatigue score, what the
 * week means, and three answers: accept, defer up to three days, end early. The app proposes,
 * the athlete decides; the screen says so in its second line.
 */
export default function FatigueRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId } = useSession();
  const today = queryClient.getQueryData<TodayData>(keys.today(athleteId ?? ''));
  const fatigue = today?.fatigue;
  const deload = fatigue?.deload;

  const act = useMutation({
    mutationFn: (action: 'ACCEPT' | 'DEFER' | 'END') =>
      workouts.deload(athleteId ?? '', { action }),
    onSuccess: () => {
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
      router.back();
    },
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('fatigue.title', { level: fatigue?.level ?? 0 })}
        onBack={() => router.back()}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <Text variant="title">
          {deload?.status === 'ACTIVE' ? t('fatigue.activeHeading') : t('fatigue.heading')}
        </Text>
        <Text variant="bodySm">{t('fatigue.intro')}</Text>

        {fatigue && fatigue.signals.length > 0 ? (
          <View className="gap-2">
            <Text variant="label">{t('fatigue.signals')}</Text>
            <View className="flex-row flex-wrap gap-2">
              {fatigue.signals.map((s) => (
                <Chip key={s} label={s} tone="accent" selected />
              ))}
            </View>
          </View>
        ) : null}

        <StatTile
          label={t('fatigue.score')}
          value={fatigue ? `${fatigue.score} / 7` : '—'}
          note={t('fatigue.scoreNote')}
        />

        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">{t('fatigue.whatTitle')}</Text>
          <Text variant="bodySm">{deload?.reason ?? t('fatigue.whatBody')}</Text>
        </View>

        {deload?.status === 'PROPOSED' ? (
          <>
            <Button
              label={t('fatigue.accept')}
              icon="forward"
              loading={act.isPending}
              onPress={() => act.mutate('ACCEPT')}
            />
            <Button
              label={t('fatigue.defer')}
              variant="secondary"
              disabled={act.isPending}
              onPress={() => act.mutate('DEFER')}
            />
          </>
        ) : null}
        {deload?.status === 'ACTIVE' ? (
          <Button
            label={t('fatigue.end')}
            variant="secondary"
            loading={act.isPending}
            onPress={() => act.mutate('END')}
          />
        ) : null}
        {!deload ? <Banner tone="neutral" title={t('fatigue.none')} /> : null}

        <Banner tone="info" title={t('fatigue.level3Title')} detail={t('fatigue.level3Detail')} />
      </ScrollView>
    </View>
  );
}
