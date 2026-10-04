import { Banner, Button, Chip, Text, TopNav } from '@complete-athlete/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { workouts } from '../../src/api/endpoints';
import { keys } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import type { TodayData } from '../../src/screens/today';

/**
 * C14 — the question a pain flag asks later: after 48 h („kako je danas?") and after seven days
 * of an active flag („bez bola u dnevnim aktivnostima?"). One tap, and the answer says what the
 * flag becomes and how the exercise comes back.
 */
type Answer = 'GONE' | 'BETTER' | 'SAME' | 'WORSE' | 'YES' | 'NO';

export default function PainAnswerRoute() {
  const { joint } = useLocalSearchParams<{ joint: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId } = useSession();
  const today = queryClient.getQueryData<TodayData>(keys.today(athleteId ?? ''));
  const question = today?.painQuestions.find((q) => q.joint === joint);
  const [choice, setChoice] = useState<string | undefined>(undefined);

  const answer = useMutation({
    mutationFn: (a: Answer) => workouts.answerPain(athleteId ?? '', joint ?? '', { answer: a }),
    onSuccess: () => {
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
    },
  });
  const res = answer.data;
  const jointName = t(`pain.joints.${joint}`, { defaultValue: joint });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={jointName} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 20 }}
      >
        <Text variant="title">{t('painAnswer.heading')}</Text>

        {question ? (
          <>
            <Text variant="label">
              {question.kind === 'REVIEW' ? t('painAnswer.afterSeven') : t('painAnswer.afterTwo')}
            </Text>
            <View className="gap-3 rounded-xl bg-surface p-4">
              <Text variant="subheading">{question.question}</Text>
              <View className="flex-row flex-wrap gap-2">
                {question.options.map((o) => (
                  <Chip
                    key={o.id}
                    label={o.label}
                    tone="neutral"
                    selected={choice === o.id}
                    onPress={() => setChoice(o.id)}
                  />
                ))}
              </View>
              <Text variant="bodySm">
                {question.kind === 'REVIEW'
                  ? t('painAnswer.reviewRule')
                  : t('painAnswer.followUpRule')}
              </Text>
            </View>
            {!res ? (
              <Button
                label={t('today.answer')}
                icon="forward"
                disabled={!choice}
                loading={answer.isPending}
                onPress={() => choice && answer.mutate(choice as Answer)}
              />
            ) : null}
          </>
        ) : !res ? (
          <Banner tone="neutral" title={t('painAnswer.nothingOpen')} />
        ) : null}

        {res ? (
          <>
            <Text variant="label">{t('painAnswer.afterAnswer')}</Text>
            <View className="gap-2 rounded-xl bg-surface p-4">
              <Text variant="subheading">
                {res.returnPlan
                  ? t('painAnswer.returnsAt', { pct: Math.round(res.returnPlan.loadFactor * 100) })
                  : t(`pain.flagStatus.${res.flag.status}`)}
              </Text>
              <Text variant="bodySm">{res.returnPlan?.message ?? res.message}</Text>
              {res.professional ? (
                <Text variant="bodySm" className="text-danger">
                  {t('painAnswer.professional')}
                </Text>
              ) : null}
            </View>
            <Button label={t('common.back')} onPress={() => router.back()} />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
