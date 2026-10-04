import { Button, Chip, Input, StatTile, Text, TopNav } from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { progress, workouts } from '../../../src/api/endpoints';
import { keys, staleness } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';

/**
 * C7 — the aerobic block: what the plan asked (target pulse, minutes of the week), what happened
 * (minutes, pulse, both halves, effort), and the drift that decides next week's minutes. Written
 * with one call; the set that carried the block is marked done alongside.
 */
const RPE = [3, 4, 5, 6, 7] as const;

export default function AerobicRoute() {
  const {
    id,
    exerciseId,
    setId,
    minutes: plannedMin,
    hrLo,
    hrHi,
    slotIndex,
  } = useLocalSearchParams<{
    id: string;
    exerciseId: string;
    setId?: string;
    minutes?: string;
    hrLo?: string;
    hrHi?: string;
    slotIndex?: string;
  }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId } = useSession();

  const prog = useQuery({
    queryKey: keys.progress(athleteId ?? ''),
    queryFn: () => progress.get(athleteId ?? ''),
    enabled: !!athleteId,
    staleTime: staleness.progress,
  });
  const week = prog.data?.zone2.at(-1);

  const [minutes, setMinutes] = useState(plannedMin ?? '');
  const [avgHr, setAvgHr] = useState('');
  const [hr1, setHr1] = useState('');
  const [hr2, setHr2] = useState('');
  const [rpe, setRpe] = useState<number | undefined>(undefined);
  const n = (s: string) => (s.trim() ? Number(s.replace(',', '.')) : undefined);
  const drift =
    n(hr1) && n(hr2)
      ? Math.round((((n(hr2) as number) - (n(hr1) as number)) / (n(hr1) as number)) * 100)
      : undefined;

  const save = useMutation({
    mutationFn: async () => {
      const min = n(minutes);
      if (!exerciseId || !min) throw new Error('minutes required');
      await workouts.cardio(id, {
        exerciseId,
        minutes: min,
        ...(slotIndex ? { slotIndex: Number(slotIndex) } : {}),
        ...(n(avgHr) ? { avgHr: n(avgHr) as number } : {}),
        ...(n(hr1) ? { hrFirstHalf: n(hr1) as number } : {}),
        ...(n(hr2) ? { hrSecondHalf: n(hr2) as number } : {}),
        ...(rpe !== undefined ? { rpe } : {}),
      });
      if (setId) await workouts.logSet(id, setId, { completed: true, actualSeconds: min * 60 });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.progress(athleteId) });
      router.back();
    },
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('aerobic.title')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row gap-3">
          <StatTile
            label={t('aerobic.targetHr')}
            value={hrLo && hrHi ? `${hrLo}–${hrHi}` : '—'}
            note={t('aerobic.fromAssessment')}
          />
          <StatTile
            label={t('aerobic.weekMinutes')}
            value={week ? String(week.minutes) : '—'}
            {...(week?.planned
              ? {
                  note: t('aerobic.weekNote', {
                    planned: week.planned,
                    left: Math.max(week.planned - week.minutes, 0),
                  }),
                }
              : {})}
          />
        </View>

        <Text variant="label">{t('aerobic.entry')}</Text>
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label={t('aerobic.minutes')}
              keyboardType="number-pad"
              value={minutes}
              onChangeText={setMinutes}
              placeholder={plannedMin ?? '30'}
            />
          </View>
          <View className="flex-1">
            <Input
              label={t('aerobic.avgHr')}
              keyboardType="number-pad"
              value={avgHr}
              onChangeText={setAvgHr}
              placeholder="134"
            />
          </View>
        </View>
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label={t('aerobic.hrFirst')}
              keyboardType="number-pad"
              value={hr1}
              onChangeText={setHr1}
              placeholder="131"
            />
          </View>
          <View className="flex-1">
            <Input
              label={t('aerobic.hrSecond')}
              keyboardType="number-pad"
              value={hr2}
              onChangeText={setHr2}
              placeholder="138"
            />
          </View>
        </View>

        <Text variant="label">{t('aerobic.effort')}</Text>
        <View className="flex-row gap-2">
          {RPE.map((r) => (
            <View key={r} className="flex-1">
              <Chip
                label={String(r)}
                tone="neutral"
                selected={rpe === r}
                onPress={() => setRpe(r)}
              />
            </View>
          ))}
        </View>

        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">
            {drift !== undefined ? t('aerobic.driftTitle', { drift }) : t('aerobic.driftEmpty')}
          </Text>
          <Text variant="bodySm">
            {drift !== undefined ? t('aerobic.driftBody', { hr1, hr2 }) : t('aerobic.driftHint')}
          </Text>
        </View>
        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">{t('aerobic.intervalsTitle')}</Text>
          <Text variant="bodySm">{t('aerobic.intervalsBody')}</Text>
        </View>

        <Button
          label={t('aerobic.save')}
          icon="forward"
          disabled={!n(minutes)}
          loading={save.isPending}
          onPress={() => save.mutate()}
        />
      </ScrollView>
    </View>
  );
}
