import {
  BigNumber,
  Button,
  Chip,
  formatKg,
  formatRpe,
  Icon,
  ListRow,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssessmentDraft } from '../../../../src/assessment/draft';
import { STEP_COUNT } from '../../../../src/assessment/movements';
import {
  BARBELL_STEP,
  e1rm,
  RAMP_DAYS,
  RAMP_REPS,
  type RampSet,
  RPE_CHOICES,
  rampDone,
  recordedSet,
  roundTo,
  startKg,
  suggestedJump,
} from '../../../../src/assessment/ramp';

/**
 * B2 · Korak 4 / 6 — the ramp for one exercise. Logged sets stack as plain rows; the open set is
 * a card with the suggested weight as a big number, reps, and how hard it was. „Zašto" shows the
 * e1RM the last hard set implies, so the athlete sees the number being built.
 *
 * Pain stops the ramp: the exercise is marked interrupted and the flow moves on. Nothing here is
 * a zero — an interrupted ramp is derived in week 2 from the sessions instead.
 */
export default function RampRoute() {
  const { vezba } = useLocalSearchParams<{ vezba: string }>();
  const exerciseId = vezba ?? 'back_squat';
  const day = RAMP_DAYS.B.includes(exerciseId as never) ? 'B' : 'A';
  const order: readonly string[] = RAMP_DAYS[day];
  const position = Math.max(order.indexOf(exerciseId), 0);
  const nextExercise = order[position + 1];

  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draft, patch } = useAssessmentDraft();

  useEffect(() => {
    patch({ resume: `/podesavanje/procena/rampa/${exerciseId}` });
  }, [exerciseId, patch]);

  const sets: RampSet[] = draft.ramps?.[exerciseId] ?? [];
  const last = sets.at(-1);
  const jump = last ? suggestedJump(last.rpe) : 0;
  const oldKg = draft.answers[`load.${exerciseId}.kg`];
  const suggested = last
    ? roundTo(last.kg + jump, BARBELL_STEP)
    : startKg(exerciseId, typeof oldKg === 'number' ? oldKg : undefined);

  const [kg, setKg] = useState(suggested);
  const [reps, setReps] = useState(RAMP_REPS);
  const [rpe, setRpe] = useState<number | undefined>(undefined);
  // A new suggestion arrives after every logged set; the card follows it.
  useEffect(() => {
    setKg(suggested);
    setReps(RAMP_REPS);
    setRpe(undefined);
  }, [suggested]);

  const done = rampDone(sets);
  const name = t(`assessment.exercise.${exerciseId}`, { defaultValue: exerciseId });
  const lastE1rm = last ? e1rm(last.kg, last.reps, last.rpe) : null;

  const writeRamp = (next: RampSet[]) =>
    patch({ ramps: { ...(draft.ramps ?? {}), [exerciseId]: next } });

  const logSet = () => {
    if (rpe === undefined) return;
    writeRamp([...sets, { kg, reps, rpe }]);
  };

  const leaveExercise = (interrupted: boolean) => {
    const counted = recordedSet(sets);
    const strength = draft.strength.filter((s) => s.exerciseId !== exerciseId);
    patch({
      strength: counted && !interrupted ? [...strength, { exerciseId, ...counted }] : strength,
      interrupted: interrupted
        ? Array.from(new Set([...(draft.interrupted ?? []), exerciseId]))
        : (draft.interrupted ?? []).filter((x) => x !== exerciseId),
      ...(nextExercise ? {} : day === 'A' ? { dayADoneAt: new Date().toISOString() } : {}),
    });
    if (nextExercise) router.push(`/podesavanje/procena/rampa/${nextExercise}`);
    else if (day === 'A') router.replace('/podesavanje/procena/pauza');
    else router.push('/podesavanje/procena/relativna');
  };

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('assessment.title')}
        onBack={() => router.back()}
        step={{ step: day === 'A' ? 4 : 6, total: STEP_COUNT }}
        progress={(day === 'A' ? 3 : 5) / STEP_COUNT}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 16, gap: 20 }}
      >
        <Text variant="title" className="text-center">
          {t('assessment.ramp.title', { name })}
        </Text>
        <Text variant="bodySm" className="text-center">
          {t('assessment.ramp.intro')}
        </Text>

        {sets.length > 0 ? (
          <View>
            {sets.map((s, i) => (
              <ListRow
                key={String(i)}
                title={t('assessment.ramp.set', { n: i + 1 })}
                meta={`RPE ${formatRpe(s.rpe)}`}
                value={`${formatKg(s.kg)} kg × ${s.reps}`}
                trailing="none"
              />
            ))}
          </View>
        ) : null}

        {!done ? (
          <View className="gap-3 rounded-xl bg-surface p-4">
            <Text variant="subheading">
              {last
                ? t('assessment.ramp.openSuggest', { n: sets.length + 1, jump: formatKg(jump) })
                : t('assessment.ramp.openFirst', { n: 1 })}
            </Text>
            <BigNumber
              value={formatKg(kg)}
              unit="kg"
              hint={
                last
                  ? t('assessment.ramp.hintJump', {
                      jump: formatKg(jump),
                      step: formatKg(BARBELL_STEP),
                    })
                  : t('assessment.ramp.hintStart', { step: formatKg(BARBELL_STEP) })
              }
              onMinus={() => setKg((v) => Math.max(BARBELL_STEP, v - BARBELL_STEP))}
              onPlus={() => setKg((v) => v + BARBELL_STEP)}
            />

            <View className="h-control flex-row items-center rounded-control bg-raised">
              <Pressable
                accessibilityRole="button"
                onPress={() => setReps((r) => Math.max(1, r - 1))}
                className="h-full w-14 items-center justify-center active:opacity-60"
              >
                <Icon name="minus" size={22} color="#F3F3F4" />
              </Pressable>
              <View className="flex-1 items-center">
                <Text variant="heading" tabular>
                  {String(reps)}
                </Text>
                <Text variant="caption">{t('assessment.reps').toLowerCase()}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => setReps((r) => Math.min(12, r + 1))}
                className="h-full w-14 items-center justify-center active:opacity-60"
              >
                <Icon name="plus" size={22} color="#F3F3F4" />
              </Pressable>
            </View>

            <Text variant="label">{t('assessment.ramp.howHard')}</Text>
            <View className="flex-row gap-2">
              {RPE_CHOICES.map((r) => (
                <View key={r} className="flex-1">
                  <Chip
                    label={formatRpe(r)}
                    tone="neutral"
                    selected={rpe === r}
                    onPress={() => setRpe(r)}
                  />
                </View>
              ))}
            </View>

            <Button
              label={t('assessment.ramp.logSet')}
              icon="forward"
              disabled={rpe === undefined}
              onPress={logSet}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => leaveExercise(true)}
              className="h-10 items-center justify-center active:opacity-70"
            >
              <Text variant="label" style={{ color: '#EF4444' }}>
                {t('assessment.ramp.pain')}
              </Text>
            </Pressable>
          </View>
        ) : null}

        <Text variant="bodySm">
          {t('assessment.why')}:{' '}
          {last && lastE1rm !== null
            ? t('assessment.ramp.whyE1rm', {
                rpe: formatRpe(last.rpe),
                kg: formatKg(last.kg),
                reps: last.reps,
                e1rm: lastE1rm,
              })
            : t('assessment.ramp.why')}
        </Text>

        <Button
          label={t('assessment.ramp.finish', { name })}
          icon="forward"
          variant={done ? 'primary' : 'secondary'}
          disabled={sets.length === 0}
          onPress={() => leaveExercise(false)}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          className="h-10 items-center justify-center active:opacity-70"
        >
          <Text variant="label" className="text-accent">
            {t('assessment.ramp.saveAndExit')}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
