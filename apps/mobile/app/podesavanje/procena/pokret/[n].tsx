import {
  BigNumber,
  Button,
  Dots,
  Icon,
  OptionRow,
  Segmented,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssessmentDraft } from '../../../../src/assessment/draft';
import { MOVEMENT_COUNT, MOVEMENTS, STEP_COUNT } from '../../../../src/assessment/movements';

/**
 * B2 · Korak 3 — one movement per screen. A photo of the start position, the name, and three
 * outcomes that are not grades: what happened (full range, limited, pain). Knee-to-wall is the
 * exception: a number in centimetres per side, and the hint compares the two.
 *
 * Outcome ids are the API's `TestResult`; the draft keeps them under `movement[field][side]`.
 */
const OUTCOMES = [
  { value: 'PASS', icon: 'done', tone: 'green' },
  { value: 'LIMITED', icon: 'minus', tone: 'yellow' },
  { value: 'PAIN', icon: 'close', tone: 'red' },
] as const;

type Side = 'left' | 'right';

export default function MovementRoute() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const index = Math.min(Math.max(Number(n) || 1, 1), MOVEMENT_COUNT);
  const m = MOVEMENTS[index - 1];
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draft, patch } = useAssessmentDraft();
  const [side, setSide] = useState<Side>('left');

  useEffect(() => {
    patch({ resume: `/podesavanje/procena/pokret/${index}` });
  }, [index, patch]);

  if (!m) return null;
  const movement = (draft.movement ?? {}) as Record<string, Record<string, unknown> | string>;
  const write = (value: Record<string, unknown> | string) =>
    patch({ movement: { ...movement, [m.field]: value } });

  // ---- judged outcome
  const current =
    m.kind === 'result'
      ? m.side
        ? (movement[m.field] as Record<string, unknown> | undefined)?.[m.side]
        : movement[m.field]
      : undefined;
  const choose = (value: string) => {
    if (m.kind !== 'result') return;
    if (m.side)
      write({ ...((movement[m.field] as Record<string, unknown>) ?? {}), [m.side]: value });
    else write(value);
  };

  // ---- centimetres
  const cm = (movement.kneeToWall as Record<string, number> | undefined) ?? {};
  const key = side === 'left' ? 'leftCm' : 'rightCm';
  const other = side === 'left' ? 'rightCm' : 'leftCm';
  const cmValue = cm[key] ?? 10;
  const setCm = (v: number) =>
    write({ leftCm: cm.leftCm ?? 10, rightCm: cm.rightCm ?? 10, [key]: Math.max(0, v) });
  const diff = cm[other] !== undefined ? Math.abs(cmValue - (cm[other] ?? 0)) : undefined;

  const answered =
    m.kind === 'cm' ? cm.leftCm !== undefined && cm.rightCm !== undefined : !!current;
  const title = `${t(`assessment.movement.${m.id}.title`)}`;

  const next = () => {
    if (index < MOVEMENT_COUNT) router.push(`/podesavanje/procena/pokret/${index + 1}`);
    else router.push('/podesavanje/procena/rampa/back_squat');
  };

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('assessment.movementTitle')}
        onBack={() => router.back()}
        step={{ step: 3, total: STEP_COUNT }}
        progress={2 / STEP_COUNT}
      />
      <ScrollView className="px-gutter" contentContainerStyle={{ paddingTop: 4, gap: 16 }}>
        <Dots total={MOVEMENT_COUNT} current={index} />

        {m.kind === 'result' ? (
          <>
            {/* Fotografija početne pozicije dolazi sa serijom od 37 slika; do tada glif pokreta. */}
            <View className="h-[200px] items-center justify-center rounded-xl bg-surface">
              <Icon name={m.icon} size={64} color="#50535B" strokeWidth={1.5} />
            </View>
            <View className="gap-1">
              <Text variant="title" className="text-center">
                {title}
              </Text>
              <Text variant="bodySm" className="text-center">
                {t('assessment.movement.noGrade')}
              </Text>
            </View>
            <View className="gap-2.5">
              {OUTCOMES.map((o) => (
                <OptionRow
                  key={o.value}
                  label={t(`assessment.outcome.${o.value}.label`)}
                  detail={t(`assessment.outcome.${o.value}.detail`)}
                  icon={o.icon}
                  tone={o.tone}
                  mode="single"
                  selected={current === o.value}
                  onPress={() => choose(o.value)}
                />
              ))}
            </View>
          </>
        ) : (
          <View className="gap-5 pt-2">
            <Text variant="title" className="text-center">
              {`${title} · ${t(`assessment.side.${side}`)}`}
            </Text>
            <Text variant="bodySm" className="text-center">
              {t('assessment.movement.knee_to_wall.intro')}
            </Text>
            <Segmented
              options={[
                { value: 'left', label: t('assessment.side.left') },
                { value: 'right', label: t('assessment.side.right') },
              ]}
              value={side}
              onChange={setSide}
            />
            <View className="pt-2">
              <BigNumber
                value={String(cmValue)}
                unit="cm"
                hint={
                  diff !== undefined
                    ? t('assessment.movement.knee_to_wall.compare', {
                        side: t(
                          `assessment.side.${side === 'left' ? 'right' : 'left'}`,
                        ).toLowerCase(),
                        cm: cm[other],
                        diff,
                        verdict: t(
                          diff <= 2
                            ? 'assessment.movement.knee_to_wall.normal'
                            : 'assessment.movement.knee_to_wall.asymmetric',
                        ),
                      })
                    : t('assessment.movement.knee_to_wall.hint')
                }
                onMinus={() => setCm(cmValue - 1)}
                onPlus={() => setCm(cmValue + 1)}
              />
            </View>
          </View>
        )}
      </ScrollView>

      <View className="gap-1 px-gutter" style={{ paddingBottom: insets.bottom + 8 }}>
        <Button
          label={
            index === MOVEMENT_COUNT
              ? t('assessment.movement.toRamp')
              : t('assessment.movement.next')
          }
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
