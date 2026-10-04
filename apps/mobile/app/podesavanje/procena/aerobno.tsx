import {
  Banner,
  Button,
  Chip,
  Input,
  ProgressRing,
  StatTrio,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssessmentDraft } from '../../../src/assessment/draft';
import { STEP_COUNT } from '../../../src/assessment/movements';

/**
 * B2 · Korak 8 — twenty minutes flat. The ring is the clock; under it the three numbers the
 * test is about (power, heart rate in each half) and the fields that fill them. Without a
 * heart-rate monitor the test still counts: RPE and the talk test stand in for pulse.
 */
const TEST_SECONDS = 20 * 60;
const RPE_CHOICES = [4, 5, 6, 7, 8] as const;

export default function AerobicRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draft, patch } = useAssessmentDraft();
  const ae = draft.aerobic ?? {};
  const noHr = draft.answers['aerobic.hrSource'] === 'none';

  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    patch({ resume: '/podesavanje/procena/aerobno' });
  }, [patch]);
  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const elapsed =
    startedAt === null ? 0 : Math.min(TEST_SECONDS, Math.floor((now - startedAt) / 1000));
  const left = TEST_SECONDS - elapsed;
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  const set = (key: string, s: string) =>
    patch({ aerobic: { ...ae, [key]: s.trim() ? Number(s.replace(',', '.')) : undefined } });
  const numStr = (v: unknown) => (typeof v === 'number' ? String(v) : '');
  const hr1 = typeof ae.hrFirstHalf === 'number' ? ae.hrFirstHalf : undefined;
  const hr2 = typeof ae.hrSecondHalf === 'number' ? ae.hrSecondHalf : undefined;
  const drift = hr1 && hr2 ? Math.round(((hr2 - hr1) / hr1) * 100) : undefined;

  const ready = typeof ae.rpe === 'number' && (noHr || (hr1 !== undefined && hr2 !== undefined));

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('assessment.title')}
        onBack={() => router.back()}
        step={{ step: 8, total: STEP_COUNT }}
        progress={7 / STEP_COUNT}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 16, gap: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text variant="title" className="text-center">
          {t('assessment.aerobic.title')}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('assessment.aerobic.startTimer')}
          onPress={() => setStartedAt((s) => (s === null ? Date.now() : s))}
          className="items-center active:opacity-80"
        >
          <ProgressRing
            value={elapsed / TEST_SECONDS}
            label={clock}
            size={150}
            stroke={14}
            color={left === 0 ? '#84CC16' : '#F97316'}
          />
          {startedAt === null ? (
            <Text variant="caption" className="pt-2 text-accent">
              {t('assessment.aerobic.startTimer')}
            </Text>
          ) : null}
        </Pressable>

        <Text variant="bodySm" className="text-center">
          {t('assessment.aerobic.intro')}
        </Text>

        <StatTrio
          items={[
            {
              value: typeof ae.avgWatts === 'number' ? `${ae.avgWatts} W` : '—',
              label: t('assessment.aerobic.power'),
            },
            { value: hr1 !== undefined ? String(hr1) : '—', label: t('assessment.aerobic.hr1') },
            { value: hr2 !== undefined ? String(hr2) : '—', label: t('assessment.aerobic.hr2') },
          ]}
        />

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label={t('assessment.aerobic.avgPower')}
              unit="W"
              keyboardType="number-pad"
              placeholder="165"
              value={numStr(ae.avgWatts)}
              onChangeText={(s) => set('avgWatts', s)}
            />
          </View>
          {!noHr ? (
            <View className="flex-1">
              <Input
                label={t('assessment.aerobic.targetHr')}
                keyboardType="number-pad"
                placeholder="135"
                value={numStr(ae.targetHr)}
                onChangeText={(s) => set('targetHr', s)}
              />
            </View>
          ) : null}
        </View>
        {!noHr ? (
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Input
                label={t('assessment.aerobic.hrFirst')}
                keyboardType="number-pad"
                placeholder="131"
                value={numStr(ae.hrFirstHalf)}
                onChangeText={(s) => set('hrFirstHalf', s)}
              />
            </View>
            <View className="flex-1">
              <Input
                label={t('assessment.aerobic.hrSecond')}
                keyboardType="number-pad"
                placeholder="138"
                value={numStr(ae.hrSecondHalf)}
                onChangeText={(s) => set('hrSecondHalf', s)}
                {...(drift !== undefined ? { hint: t('assessment.aerobic.drift', { drift }) } : {})}
              />
            </View>
          </View>
        ) : null}

        <Text variant="label">{t('assessment.aerobic.effort')}</Text>
        <View className="flex-row gap-2">
          {RPE_CHOICES.map((r) => (
            <View key={r} className="flex-1">
              <Chip
                label={String(r)}
                tone="neutral"
                selected={ae.rpe === r}
                onPress={() => patch({ aerobic: { ...ae, rpe: r } })}
              />
            </View>
          ))}
        </View>

        {!noHr ? (
          <Banner
            tone="info"
            title={t('assessment.aerobic.noMonitor')}
            detail={t('assessment.aerobic.noMonitorDetail')}
            action={{
              label: t('assessment.aerobic.withoutHr'),
              onPress: () => patch({ answers: { ...draft.answers, 'aerobic.hrSource': 'none' } }),
            }}
          />
        ) : null}

        <Text variant="bodySm">
          {t('assessment.why')}: {t('assessment.aerobic.why')}
        </Text>

        <Button
          label={t('assessment.aerobic.finish')}
          icon="forward"
          disabled={!ready}
          onPress={() => router.push('/podesavanje/procena/rezultat')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          className="h-10 items-center justify-center active:opacity-70"
        >
          <Text variant="label" className="text-accent">
            {t('assessment.saveAndExit')}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
