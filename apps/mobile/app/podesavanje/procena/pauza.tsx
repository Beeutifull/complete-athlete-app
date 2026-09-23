import {
  Button,
  Chip,
  formatKg,
  formatRpe,
  ProgressRing,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssessmentDraft } from '../../../src/assessment/draft';
import { STEP_COUNT } from '../../../src/assessment/movements';
import { RAMP_DAYS } from '../../../src/assessment/ramp';

/**
 * B2 · Korak 5 — the mandatory pause. Day A loaded the legs; day B waits 48 h, at most 72. The
 * ring counts the hours down, the card names the day it opens, and the chips show what is
 * already in the draft so the athlete knows nothing is lost by leaving.
 *
 * Once the 48 h have passed the same screen turns into the door to day B.
 */
const PAUSE_MIN_H = 48;
const WEEKDAY: Record<string, number> = { thu: 4, fri: 5, sat: 6 };

export default function PauseRoute() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { draft, patch } = useAssessmentDraft();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    patch({ resume: '/podesavanje/procena/pauza' });
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, [patch]);

  const doneAt = draft.dayADoneAt ? Date.parse(draft.dayADoneAt) : now;
  const opensAt = doneAt + PAUSE_MIN_H * 3_600_000;
  const hoursLeft = Math.max(0, Math.ceil((opensAt - now) / 3_600_000));
  const open = hoursLeft === 0;

  // The day the athlete picked for day B, on or after the 48 h mark.
  const wanted = WEEKDAY[String(draft.answers['history.dayB'] ?? '')];
  const dayB = new Date(opensAt);
  if (wanted !== undefined) while (dayB.getDay() !== wanted) dayB.setDate(dayB.getDate() + 1);
  const locale = i18n.language === 'en' ? 'en-GB' : 'sr-RS';
  const dayBText = dayB.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const weekday = dayB.toLocaleDateString(locale, { weekday: 'long' });

  const logged = RAMP_DAYS.A.map((id) => ({
    id,
    set: draft.strength.find((s) => s.exerciseId === id),
    interrupted: draft.interrupted?.includes(id) ?? false,
  }));

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={t('assessment.title')}
        onBack={() => router.back()}
        step={{ step: 5, total: STEP_COUNT }}
        progress={4 / STEP_COUNT}
      />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 16, gap: 20 }}
      >
        <Text variant="title" className="text-center">
          {open ? t('assessment.pause.titleOpen') : t('assessment.pause.title')}
        </Text>

        <View className="items-center py-2">
          <ProgressRing
            value={open ? 1 : 1 - hoursLeft / PAUSE_MIN_H}
            label={open ? t('assessment.pause.dayB') : `${hoursLeft} h`}
            size={170}
            stroke={16}
            color={open ? '#84CC16' : '#F97316'}
          />
        </View>

        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">
            {open ? t('assessment.pause.cardOpen') : t('assessment.pause.card', { date: dayBText })}
          </Text>
          <Text variant="bodySm">{t('assessment.pause.cardBody')}</Text>
        </View>

        <View className="gap-3">
          <Text variant="label">{t('assessment.pause.logged')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {logged.map(({ id, set, interrupted }) => (
              <Chip
                key={id}
                tone={interrupted ? 'danger' : 'accent'}
                label={
                  set
                    ? `${t(`assessment.exercise.${id}`)} · ${formatKg(set.kg)} × ${set.reps} · RPE ${formatRpe(set.rpe)}`
                    : `${t(`assessment.exercise.${id}`)} · ${t(interrupted ? 'assessment.pause.interrupted' : 'assessment.pause.missing')}`
                }
              />
            ))}
          </View>
        </View>

        <Text variant="bodySm">
          {t('assessment.pause.note', { weekday: weekday.toLowerCase() })}
        </Text>

        <View className="gap-2 pt-2">
          {open ? (
            <Button
              label={t('assessment.pause.startDayB')}
              icon="forward"
              onPress={() => router.push(`/podesavanje/procena/rampa/${RAMP_DAYS.B[0]}`)}
            />
          ) : (
            <>
              <Button
                label={
                  draft.remindAt
                    ? t('assessment.pause.reminderSet')
                    : t('assessment.pause.remind', { weekday: weekday.toLowerCase() })
                }
                variant="secondary"
                disabled={!!draft.remindAt}
                // Local notifications come with the C screens; until then the wish is written down.
                onPress={() => patch({ remindAt: dayB.toISOString() })}
              />
              <Button
                label={t('assessment.pause.toToday')}
                icon="forward"
                onPress={() => router.replace('/')}
              />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
