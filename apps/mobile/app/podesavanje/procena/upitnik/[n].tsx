import { Button, Input, SelectTile, Text, TileGrid, TopNav } from '@complete-athlete/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssessmentDraft } from '../../../../src/assessment/draft';
import { QUESTION_COUNT, QUESTIONS } from '../../../../src/assessment/questions';

/**
 * B2 · Korak 1 — one question per screen. The chip in the nav says „3 od 17", the bar under it
 * fills, the answer is a tile, and „Zašto" explains what the plan does with it. Every answer
 * lands in the draft at once, so leaving on question 9 and coming back lands on question 9.
 */
export default function QuestionRoute() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const index = Math.min(Math.max(Number(n) || 1, 1), QUESTION_COUNT);
  const q = QUESTIONS[index - 1];
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draft, answer, patch } = useAssessmentDraft();

  useEffect(() => {
    patch({ resume: `/podesavanje/procena/upitnik/${index}` });
  }, [index, patch]);

  if (!q) return null;
  const value = draft.answers[q.id];
  const kg = draft.answers[`${q.id}.kg`];
  const reps = draft.answers[`${q.id}.reps`];

  const answered =
    q.kind === 'choice'
      ? value !== undefined
      : q.kind === 'number'
        ? q.optional || (typeof value === 'number' && value >= q.min && value <= q.max)
        : q.optional || (typeof kg === 'number' && typeof reps === 'number');

  const next = () => {
    if (index < QUESTION_COUNT) router.push(`/podesavanje/procena/upitnik/${index + 1}`);
    else router.push('/podesavanje/procena/telo');
  };

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('assessment.title')}
        onBack={() => (index > 1 ? router.back() : router.back())}
        step={{ step: index, total: QUESTION_COUNT }}
        progress={(index - 1) / QUESTION_COUNT}
      />

      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 16, gap: 24, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text variant="title" className="text-center">
          {t(`assessment.q.${q.id}.title`)}
        </Text>

        {q.kind === 'choice' ? (
          <TileGrid>
            {q.options.map((o) => (
              <SelectTile
                key={String(o.value)}
                label={t(`assessment.q.${q.id}.options.${String(o.value)}`)}
                icon={o.icon}
                selected={value === o.value}
                onPress={() => answer(q.id, o.value)}
              />
            ))}
          </TileGrid>
        ) : null}

        {q.kind === 'number' ? (
          <Input
            placeholder={String(Math.round((q.min + q.max) / 2))}
            {...(q.unit ? { unit: q.unit } : {})}
            keyboardType="number-pad"
            value={typeof value === 'number' ? String(value) : ''}
            onChangeText={(s) => answer(q.id, s.trim() ? Number(s) : undefined)}
            {...(typeof value === 'number' && (value < q.min || value > q.max)
              ? { error: t('assessment.range', { min: q.min, max: q.max }) }
              : { hint: t('assessment.optional') })}
          />
        ) : null}

        {q.kind === 'load' ? (
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Input
                label={t('assessment.kg')}
                unit="kg"
                keyboardType="decimal-pad"
                placeholder="80"
                value={typeof kg === 'number' ? String(kg) : ''}
                onChangeText={(s) =>
                  answer(`${q.id}.kg`, s.trim() ? Number(s.replace(',', '.')) : undefined)
                }
              />
            </View>
            <View className="flex-1">
              <Input
                label={t('assessment.reps')}
                keyboardType="number-pad"
                placeholder="5"
                value={typeof reps === 'number' ? String(reps) : ''}
                onChangeText={(s) => answer(`${q.id}.reps`, s.trim() ? Number(s) : undefined)}
                hint={t('assessment.optional')}
              />
            </View>
          </View>
        ) : null}

        <Text variant="bodySm">
          {t('assessment.why')}: {t(`assessment.q.${q.id}.why`)}
        </Text>
      </ScrollView>

      <View className="gap-1 px-gutter pb-2" style={{ paddingBottom: insets.bottom + 8 }}>
        <Button
          label={index === QUESTION_COUNT ? t('assessment.finishStep') : t('common.continue')}
          icon="forward"
          disabled={!answered}
          onPress={next}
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
