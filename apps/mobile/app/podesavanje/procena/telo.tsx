import { BigNumber, Button, Segmented, Text, TopNav } from '@complete-athlete/ui';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssessmentDraft } from '../../../src/assessment/draft';
import { STEP_COUNT } from '../../../src/assessment/movements';

/**
 * B2 · Korak 2 — weight and waist, one big number at a time. A switch picks which, the readout
 * shows it, minus and plus move it by the step the tape and the scale actually have.
 */
const STEP = { weightKg: 0.1, waistCm: 0.5 } as const;
const DEFAULT = { weightKg: 80, waistCm: 85 } as const;
type Field = keyof typeof STEP;

export default function BodyRoute() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draft, patch } = useAssessmentDraft();
  const [field, setField] = useState<Field>('weightKg');

  useEffect(() => {
    patch({ resume: '/podesavanje/procena/telo' });
  }, [patch]);

  const body = draft.body ?? {};
  const value = body[field] ?? DEFAULT[field];
  const set = (next: number) =>
    patch({ body: { ...body, [field]: Math.round(Math.max(next, 0) * 10) / 10 } });

  const fmt = (n: number, digits: number) =>
    n.toLocaleString(i18n.language === 'en' ? 'en-GB' : 'sr-RS', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('assessment.title')}
        onBack={() => router.back()}
        step={{ step: 2, total: STEP_COUNT }}
        progress={1 / STEP_COUNT}
      />
      <View className="flex-1 gap-5 px-gutter pt-6">
        <Text variant="title" className="text-center">
          {t('assessment.body.title')}
        </Text>
        <Text variant="bodySm" className="text-center">
          {t('assessment.body.intro')}
        </Text>
        <Segmented
          options={[
            { value: 'weightKg', label: t('assessment.body.weight') },
            { value: 'waistCm', label: t('assessment.body.waist') },
          ]}
          value={field}
          onChange={setField}
        />
        <View className="pt-4">
          <BigNumber
            value={field === 'weightKg' ? fmt(value, 1) : fmt(value, value % 1 ? 1 : 0)}
            unit={field === 'weightKg' ? 'kg' : 'cm'}
            hint={t(
              field === 'weightKg' ? 'assessment.body.weightHint' : 'assessment.body.waistHint',
            )}
            onMinus={() => set(value - STEP[field])}
            onPlus={() => set(value + STEP[field])}
          />
        </View>
      </View>

      <View className="gap-1 px-gutter" style={{ paddingBottom: insets.bottom + 8 }}>
        <Button
          label={t('assessment.body.next')}
          icon="forward"
          onPress={() => {
            // Whatever the athlete did not touch is still recorded: the default is a real number.
            patch({
              body: {
                weightKg: body.weightKg ?? DEFAULT.weightKg,
                waistCm: body.waistCm ?? DEFAULT.waistCm,
              },
            });
            router.push('/podesavanje/procena/pokret/1');
          }}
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
      </View>
    </View>
  );
}
