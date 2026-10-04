import {
  Banner,
  Button,
  Segmented,
  SubstituteList,
  type SubstituteOption,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { workouts } from '../../../src/api/endpoints';
import { keys, staleness } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';
import { exerciseNames } from '../../../src/content/exercises';
import type { TodayData } from '../../../src/screens/today';

/**
 * C6 — swapping an exercise. The alternatives come from the plan's slot, graded (full, partial,
 * fallback), never from a search; the history stays tied to the original. A partial swap is
 * named for what it costs: the week does not count towards leaving the phase.
 */
type Grade = 'full' | 'partial' | 'fallback';

export default function SwapRoute() {
  const { id, exerciseId, date } = useLocalSearchParams<{
    id: string;
    exerciseId: string;
    date?: string;
  }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId } = useSession();
  const [reason, setReason] = useState<'pain' | 'equipment'>('pain');
  const [choice, setChoice] = useState<string | undefined>(undefined);

  const day = useQuery({
    queryKey: keys.today(athleteId ?? '', date),
    queryFn: () => workouts.today(athleteId ?? '', date),
    enabled: !!athleteId,
    staleTime: staleness.today,
  });
  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    staleTime: staleness.content,
  });
  const name = (exId: string) => names.data?.[exId]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? exId;

  const slot = (day.data as TodayData | undefined)?.session?.sections
    .flatMap((s) => s.slots)
    .find((s) => s.exerciseId === exerciseId) as
    | {
        alternatives?: { exerciseId: string; grade: Grade }[];
        loadKg?: number;
        sets?: number;
        reps?: number | [number, number];
      }
    | undefined;
  const options: SubstituteOption[] = (slot?.alternatives ?? []).map((a) => ({
    exerciseId: a.exerciseId,
    name: name(a.exerciseId),
    grade: a.grade,
  }));
  const chosen = options.find((o) => o.exerciseId === choice);

  const sets = (
    (
      queryClient.getQueryData(keys.workout(id)) as
        | { sets?: { id: string; exerciseId: string; completed: boolean }[] }
        | undefined
    )?.sets ?? []
  ).filter((s) => s.exerciseId === exerciseId && !s.completed);

  const swap = useMutation({
    mutationFn: async () => {
      if (!choice) throw new Error('no choice');
      for (const s of sets) await workouts.logSet(id, s.id, { exerciseId: choice });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
      router.back();
    },
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={name(exerciseId ?? '')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <Segmented
          options={[
            { value: 'pain', label: t('ui.painButton') },
            { value: 'equipment', label: t('swap.noEquipment') },
          ]}
          value={reason}
          onChange={setReason}
        />
        <Text variant="bodySm">{t('swap.intro', { name: name(exerciseId ?? '') })}</Text>

        <View className="gap-2">
          <Text variant="label">{t('swap.alternatives')}</Text>
          {options.length > 0 ? (
            <SubstituteList
              reason={reason}
              options={options}
              selected={choice}
              onSelect={setChoice}
            />
          ) : (
            <Text variant="bodySm">{day.isPending ? t('common.loading') : t('swap.none')}</Text>
          )}
        </View>

        {chosen?.grade === 'partial' ? (
          <Banner
            tone="info"
            title={t('swap.partialTitle')}
            detail={t('swap.partialDetail', { name: name(exerciseId ?? '') })}
          />
        ) : chosen?.grade === 'fallback' ? (
          <Banner
            tone="warning"
            title={t('swap.fallbackTitle')}
            detail={t('swap.fallbackDetail')}
          />
        ) : null}

        <Button
          label={chosen ? t('swap.swapWith', { name: chosen.name }) : t('swap.choose')}
          icon="forward"
          disabled={!chosen || sets.length === 0}
          loading={swap.isPending}
          onPress={() => swap.mutate()}
        />
        <Button label={t('swap.skipToday')} variant="secondary" onPress={() => router.back()} />
      </ScrollView>
    </View>
  );
}
