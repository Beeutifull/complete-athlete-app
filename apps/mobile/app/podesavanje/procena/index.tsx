import { Button, ImageHero, ListRow, StatTrio, Steps, Text } from '@complete-athlete/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenImage } from '../../../src/images';

/**
 * B2 · Uvod — what the assessment is before it starts: nine steps over two days, no grades.
 * The photograph carries the mood; the panel under it says how long, what pauses, and the three
 * rules the athlete must know before the first question (draft waits, pain stops, pause is
 * mandatory).
 */
export default function AssessmentIntroRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerStyle={{ paddingBottom: insets.bottom + 8 }}
      bounces={false}
    >
      <ImageHero
        source={screenImage('assessment')}
        height={440}
        insetTop={insets.top}
        title={t('assessment.intro.title')}
        titleSize="title"
        meta={t('assessment.intro.meta')}
        onBack={() => router.back()}
        scrim={1}
      />

      <View className="gap-4 px-gutter pt-6">
        <Steps
          items={[
            { label: t('assessment.stages.questionnaire'), state: 'done' },
            { label: t('assessment.stages.body'), state: 'done' },
            { label: t('assessment.stages.ramps'), state: 'current' },
            { label: t('assessment.stages.aerobic'), state: 'pending' },
          ]}
        />
        <StatTrio
          items={[
            { value: '≈ 25 min', label: t('assessment.intro.today') },
            { value: '48–72 h', label: t('assessment.intro.pause') },
            { value: '≈ 60 min', label: t('assessment.intro.dayB') },
          ]}
        />

        <View>
          <ListRow
            title={t('assessment.intro.draftTitle')}
            meta={t('assessment.intro.draftMeta')}
            trailing="none"
          />
          <ListRow
            title={t('assessment.intro.painTitle')}
            meta={t('assessment.intro.painMeta')}
            trailing="none"
          />
          <ListRow
            title={t('assessment.intro.pauseTitle')}
            meta={t('assessment.intro.pauseMeta')}
            trailing="none"
          />
        </View>

        <Button
          label={t('assessment.intro.start')}
          icon="forward"
          onPress={() => router.push('/podesavanje/procena/upitnik/1')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          className="h-10 items-center justify-center active:opacity-70"
        >
          <Text variant="label" className="text-accent">
            {t('assessment.intro.later')}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
