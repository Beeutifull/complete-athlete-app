import { Button, Icon, Input, ListRow, StatTrio, Text, TopNav } from '@complete-athlete/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { workouts } from '../../../src/api/endpoints';
import { keys } from '../../../src/api/queries';

/**
 * C8 — the session is done: what goes up, what stays, in the language of the rules. The
 * decisions come from the finish call and are read here from the query cache the session
 * screen filled; finishing twice returns the same decisions, so nothing here is fragile.
 */
type Finish = Awaited<ReturnType<typeof workouts.finish>>;
export interface FinishSummary {
  finish: Finish;
  sessionName: string;
  setsDone: number;
  setsTotal: number;
  tonnageKg: number;
  minutes: number;
  names: Record<string, string>;
}

const ACTION_ICON: Record<string, 'progress' | 'minus' | 'repeat' | 'pain' | 'warning' | 'done'> = {
  INCREASE: 'progress',
  DECREASE: 'minus',
  HOLD: 'repeat',
  CALIBRATE: 'repeat',
  DELOAD: 'minus',
  PAIN_FLOW: 'pain',
  DEFER: 'warning',
  PROGRESS_LEVEL: 'progress',
  REGRESS_LEVEL: 'minus',
};

export default function SessionEndRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const summary = queryClient.getQueryData<FinishSummary>([...keys.workout(id), 'finish']);
  const [note, setNote] = useState('');

  const decisions = summary?.finish.decisions ?? [];
  const headline =
    decisions.find((d) => d.action === 'INCREASE' && d.nextKg !== undefined) ?? decisions[0];
  const rest = decisions.filter((d) => d !== headline);
  const name = (exId: string) => summary?.names[exId] ?? exId;

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav onBack={() => router.replace('/')} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingBottom: insets.bottom + 16, gap: 16 }}
      >
        <View className="items-center gap-3 rounded-xl bg-surface px-5 pt-6 pb-5">
          <View className="h-14 w-14 items-center justify-center rounded-pill bg-success">
            <Icon name="done" size={26} color="#111214" strokeWidth={2.5} />
          </View>
          <Text variant="title" className="text-center">
            {t('sessionEnd.done', { name: summary?.sessionName ?? '' })}
          </Text>
          <Text variant="bodySm" className="text-center">
            {t('sessionEnd.intro')}
          </Text>
          <StatTrio
            items={[
              {
                value: summary ? `${summary.setsDone}/${summary.setsTotal}` : '—',
                label: t('today.setsLabel'),
              },
              {
                value: summary
                  ? `${Math.round(summary.tonnageKg).toLocaleString('sr-RS')} kg`
                  : '—',
                label: t('sessionEnd.tonnage'),
              },
              { value: summary ? `${summary.minutes} min` : '—', label: t('today.duration') },
            ]}
          />
        </View>

        {headline ? (
          <View className="flex-row items-center gap-3 rounded-xl bg-accent px-4 py-3.5">
            <View className="flex-1 gap-0.5">
              <Text variant="label" style={{ color: '#FFFFFF' }}>
                {headline.nextKg !== undefined
                  ? t('sessionEnd.goesTo', {
                      name: name(headline.exerciseId),
                      kg: String(headline.nextKg).replace('.', ','),
                    })
                  : `${name(headline.exerciseId)} · ${t(`sessionEnd.action.${headline.action}`, { defaultValue: headline.action })}`}
              </Text>
              <Text variant="bodySm" style={{ color: 'rgba(255,255,255,0.85)' }}>
                {headline.reason}
              </Text>
            </View>
            {headline.nextKg !== undefined ? (
              <View className="rounded-row bg-white/20 px-3 py-2">
                <Text variant="subheading" style={{ color: '#FFFFFF' }}>
                  {t(`sessionEnd.action.${headline.action}`, { defaultValue: headline.action })}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {rest.length > 0 ? (
          <View className="gap-2">
            {rest.map((d) => (
              <ListRow
                key={`${d.exerciseId}-${d.action}-${d.sectionType}`}
                title={name(d.exerciseId)}
                meta={d.reason}
                icon={ACTION_ICON[d.action] ?? 'repeat'}
                tone={
                  d.action === 'PAIN_FLOW'
                    ? 'yellow'
                    : d.action === 'INCREASE' || d.action === 'PROGRESS_LEVEL'
                      ? 'green'
                      : 'neutral'
                }
                trailing="none"
              />
            ))}
          </View>
        ) : null}

        <Input
          label={t('sessionEnd.note')}
          placeholder={t('sessionEnd.notePlaceholder')}
          value={note}
          onChangeText={setNote}
          multiline
        />

        <Button
          label={t('sessionEnd.toToday')}
          icon="forward"
          onPress={() => router.replace('/')}
        />
      </ScrollView>
    </View>
  );
}
