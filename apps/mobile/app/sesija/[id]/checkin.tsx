import { Button, OptionRow, ProgressRing, Segmented, Text, TopNav } from '@complete-athlete/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { workouts } from '../../../src/api/endpoints';
import { keys } from '../../../src/api/queries';
import { useSession } from '../../../src/auth/session';

/**
 * C3 — before the session: five 1–5 answers and one yes/no. The sum decides today's dose: under
 * 13 the session goes lighter, and the screen says so before the athlete presses start. Skipping
 * is allowed and honest — the engine runs without a check-in, it just cannot protect a bad day.
 */
const ITEMS = ['sleep', 'energy', 'soreness', 'stress', 'motivation'] as const;
type Item = (typeof ITEMS)[number];
const ICON: Record<Item, 'clock' | 'sharp' | 'soreness' | 'caution' | 'progress'> = {
  sleep: 'clock',
  energy: 'sharp',
  soreness: 'soreness',
  stress: 'caution',
  motivation: 'progress',
};

export default function CheckInRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId } = useSession();

  const [values, setValues] = useState<Record<Item, number>>({
    sleep: 4,
    energy: 3,
    soreness: 4,
    stress: 3,
    motivation: 4,
  });
  const [open, setOpen] = useState<Item | null>(null);
  const [pain, setPain] = useState<boolean | undefined>(undefined);
  const sum = ITEMS.reduce((n, k) => n + values[k], 0);

  const start = useMutation({
    mutationFn: (withCheckIn: boolean) =>
      workouts.start(id, withCheckIn ? { checkIn: { ...values, pain: pain ?? false } } : {}),
    onSuccess: (res) => {
      queryClient.setQueryData(keys.workout(id), res);
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.today(athleteId) });
      router.replace(`/sesija/${id}`);
    },
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('checkin.title')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 16, gap: 20 }}
      >
        <Text variant="title" className="text-center">
          {t('checkin.heading')}
        </Text>
        <Text variant="bodySm" className="text-center">
          {t('checkin.intro')}
        </Text>

        <View className="gap-2">
          {ITEMS.map((k) => (
            <View key={k} className="gap-2">
              <OptionRow
                label={`${t(`checkin.${k}`)} · ${t(`checkin.${k}Scale.${values[k]}`)}`}
                icon={ICON[k]}
                value={`${values[k]} / 5`}
                selected={open === k}
                onPress={() => setOpen(open === k ? null : k)}
              />
              {open === k ? (
                <Segmented
                  options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))}
                  value={values[k]}
                  onChange={(n) => setValues((v) => ({ ...v, [k]: n }))}
                />
              ) : null}
            </View>
          ))}
        </View>

        <View className="gap-2">
          <Text variant="label">{t('checkin.painToday')}</Text>
          <View className="w-40">
            <Segmented
              options={[
                { value: 'no', label: t('common.no') },
                { value: 'yes', label: t('common.yes') },
              ]}
              value={pain === undefined ? undefined : pain ? 'yes' : 'no'}
              onChange={(v) => setPain(v === 'yes')}
            />
          </View>
        </View>

        <View className="flex-row items-center gap-4 rounded-xl bg-surface p-4">
          <ProgressRing
            value={sum / 25}
            label={String(sum)}
            size={96}
            stroke={9}
            color={sum < 13 ? '#EAB308' : '#F97316'}
          />
          <View className="flex-1 gap-0.5">
            <Text variant="subheading">{t('checkin.sum', { sum })}</Text>
            <Text variant="bodySm">{sum < 13 ? t('checkin.lighter') : t('checkin.full')}</Text>
          </View>
        </View>

        <Button
          label={t('checkin.start')}
          icon="forward"
          loading={start.isPending}
          onPress={() => start.mutate(true)}
        />
        <Button
          label={t('checkin.skip')}
          variant="secondary"
          disabled={start.isPending}
          onPress={() => start.mutate(false)}
        />
      </ScrollView>
    </View>
  );
}
