import { Banner, Button, Input, SectionHeader, StatTile, Text, TopNav } from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { body } from '../src/api/endpoints';
import { keys, staleness } from '../src/api/queries';
import { useSession } from '../src/auth/session';
import { addDays, todayIn } from '../src/lib/dates';

/**
 * D5 — the body: the seven-morning average as the one big number, two trends, the waist over
 * four weeks, and the morning entry. No single day gets a comment; under four entries the screen
 * says „nedovoljno podataka" rather than drawing a trend out of noise (document 14).
 */
export default function BodyRoute() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId, timezone } = useSession();
  const id = athleteId ?? '';
  const today = todayIn(timezone);
  const locale = i18n.language === 'en' ? 'en-GB' : 'sr-RS';
  const fmt = (n: number, digits = 1) =>
    n.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt(Math.abs(n))} kg`;

  const history = useQuery({
    queryKey: keys.bodyLogs(id),
    queryFn: () => body.history(id, { from: addDays(today, -35), to: today }),
    enabled: !!athleteId,
    staleTime: staleness.history,
  });
  const s = history.data?.summary;
  const todayEntry = history.data?.entries.find((e) => e.measuredOn === today);

  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const num = (v: string) => (v.trim() ? Number(v.replace(',', '.')) : undefined);
  const log = useMutation({
    mutationFn: () =>
      body.log(id, {
        measuredOn: today,
        ...(num(weight) !== undefined ? { weightKg: num(weight) as number } : {}),
        ...(num(waist) !== undefined ? { waistCm: num(waist) as number } : {}),
      }),
    onSuccess: () => {
      setWeight('');
      setWaist('');
      void queryClient.invalidateQueries({ queryKey: keys.bodyLogs(id) });
    },
  });
  const canLog = num(weight) !== undefined || num(waist) !== undefined;

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('body.title')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-1 rounded-xl bg-surface p-5">
          <Text variant="caption">{t('body.sevenDay')}</Text>
          <Text variant="readout" tabular>
            {s?.weight.average !== null && s?.weight.average !== undefined
              ? fmt(s.weight.average)
              : '—'}
          </Text>
          <Text variant="bodySm">
            {s ? t('body.ofMornings', { n: s.weight.entries }) : t('body.noEntries')}
          </Text>
        </View>

        <View className="flex-row gap-3">
          <StatTile
            label={t('body.trend14')}
            value={
              s?.weight.delta14 !== null && s?.weight.delta14 !== undefined
                ? signed(s.weight.delta14)
                : '—'
            }
            note={
              s?.weight.direction14
                ? t(`body.direction.${s.weight.direction14}`)
                : t('body.notEnough')
            }
          />
          <StatTile
            label={t('body.trend28')}
            value={
              s?.weight.delta28 !== null && s?.weight.delta28 !== undefined
                ? signed(s.weight.delta28)
                : '—'
            }
            note={
              s?.weight.direction28
                ? t(`body.direction.${s.weight.direction28}`)
                : t('body.notEnough')
            }
          />
        </View>
        <StatTile
          label={t('body.waist4w')}
          value={
            s?.waist.latest
              ? `${s.waist.delta4w !== null && s.waist.delta4w !== undefined ? `${fmt(s.waist.latest.cm - s.waist.delta4w, 0)} → ` : ''}${fmt(s.waist.latest.cm, 0)} cm`
              : '—'
          }
          note={t('body.waistNote')}
        />

        <SectionHeader title={t('body.entry')} meta={t('body.morning')} />
        {todayEntry ? (
          <Banner
            tone="info"
            title={t('body.loggedToday', {
              kg: todayEntry.weightKg !== null ? fmt(todayEntry.weightKg) : '—',
            })}
          />
        ) : null}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label={t('body.weightToday')}
              unit="kg"
              keyboardType="decimal-pad"
              placeholder="82,4"
              value={weight}
              onChangeText={setWeight}
            />
          </View>
          <View className="flex-1">
            <Input
              label={t('body.waistWeekly')}
              unit="cm"
              keyboardType="decimal-pad"
              placeholder="85"
              value={waist}
              onChangeText={setWaist}
            />
          </View>
        </View>
        {log.isError ? <Banner tone="danger" title={t('body.failed')} /> : null}
        <Button
          label={t('body.log')}
          icon="forward"
          disabled={!canLog}
          loading={log.isPending}
          onPress={() => log.mutate()}
        />
        <Text variant="caption">{t('body.footnote')}</Text>
      </ScrollView>
    </View>
  );
}
