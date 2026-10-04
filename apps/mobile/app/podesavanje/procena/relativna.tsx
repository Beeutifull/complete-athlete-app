import { BigNumber, Button, OptionRow, Text, TopNav } from '@complete-athlete/ui';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssessmentDraft } from '../../../src/assessment/draft';
import { STEP_COUNT } from '../../../src/assessment/movements';

/**
 * B2 · Korak 7 — four bodyweight tests, one at a time. The list shows all four with what is
 * recorded so far; the open one is highlighted and its number is the big one under the list.
 * Reps for pull-ups and push-ups, seconds for the hang and the tuck L-sit.
 */
const TESTS = [
  { id: 'pullUps', unit: 'reps', start: 5 },
  { id: 'pushUps', unit: 'reps', start: 15 },
  { id: 'deadHangSeconds', unit: 's', start: 30 },
  { id: 'tuckLSitSeconds', unit: 's', start: 10 },
] as const;
type TestId = (typeof TESTS)[number]['id'];

export default function RelativeRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draft, patch } = useAssessmentDraft();
  const rel = draft.relative ?? {};
  const firstOpen = TESTS.findIndex((x) => rel[x.id] === undefined);
  const [index, setIndex] = useState(firstOpen === -1 ? TESTS.length - 1 : firstOpen);
  const test = TESTS[index] ?? TESTS[0];
  const [value, setValue] = useState<number>(rel[test.id] ?? test.start);

  useEffect(() => {
    patch({ resume: '/podesavanje/procena/relativna' });
  }, [patch]);

  useEffect(() => {
    setValue(draft.relative?.[test.id] ?? test.start);
  }, [test, draft.relative]);

  const allDone = TESTS.every((x) => rel[x.id] !== undefined);

  const log = () => {
    patch({ relative: { ...rel, [test.id]: value } });
    const nextOpen = TESTS.findIndex((x, i) => i !== index && rel[x.id] === undefined);
    if (nextOpen !== -1) setIndex(nextOpen);
    else router.push('/podesavanje/procena/aerobno');
  };

  const shown = (id: TestId, unit: string) =>
    rel[id] === undefined ? '—' : unit === 's' ? `${rel[id]} s` : String(rel[id]);

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('assessment.title')}
        onBack={() => router.back()}
        step={{ step: 7, total: STEP_COUNT }}
        progress={6 / STEP_COUNT}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 16, gap: 20 }}
      >
        <Text variant="title" className="text-center">
          {t('assessment.relative.title')}
        </Text>
        <Text variant="bodySm" className="text-center">
          {t('assessment.relative.intro')}
        </Text>

        <View className="gap-2">
          {TESTS.map((x, i) => (
            <OptionRow
              key={x.id}
              label={t(`assessment.relative.${x.id}`)}
              icon="strength"
              value={shown(x.id, x.unit)}
              selected={i === index}
              onPress={() => setIndex(i)}
            />
          ))}
        </View>

        <BigNumber
          value={String(value)}
          {...(test.unit === 's' ? { unit: 's' } : {})}
          hint={t(`assessment.relative.${test.id}Hint`)}
          onMinus={() => setValue((v) => Math.max(0, v - 1))}
          onPlus={() => setValue((v) => v + 1)}
        />

        <Text variant="bodySm">
          {t('assessment.why')}: {t('assessment.relative.why')}
        </Text>

        <Button
          label={
            allDone && index === TESTS.length - 1
              ? t('assessment.relative.finish')
              : t('assessment.relative.log')
          }
          icon="forward"
          onPress={log}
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
