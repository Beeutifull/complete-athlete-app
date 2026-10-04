import { Banner, Button, ListRow, SectionHeader, Sheet, Text, TopNav } from '@complete-athlete/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { exerciseImage } from '../../../src/images';
import { useWorkout } from '../../../src/session/use-workout';

/**
 * C4 · lista — the session before the work. Every exercise is one row: a photograph, the plan for
 * it, and how far it is. Nothing is logged here. „Kreni" opens the focus screen on the first
 * exercise with sets left, and a row opens it on that exercise. The list is where the athlete
 * sees the whole evening at once, and where a swap is still cheap.
 */
export default function SessionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [askAbandon, setAskAbandon] = useState(false);
  const w = useWorkout(id);

  const allDone = w.rows.length > 0 && w.done === w.rows.length;
  const openFocus = (index: number) =>
    router.push({ pathname: '/sesija/[id]/vezba', params: { id, start: String(index) } });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav
        title={`${w.sessionName}${w.phase === 'DELOAD' ? ` · ${t('session2.easyWeek')}` : w.phase === 'ASSESSMENT' ? ` · ${t('session2.assessment')}` : w.abandoned ? ` · ${t('session2.abandonedShort')}` : ''}`}
        onBack={() =>
          w.abandoned || w.done === 0 || allDone ? router.back() : setAskAbandon(true)
        }
        step={{
          step: Math.min(w.done + 1, Math.max(w.rows.length, 1)),
          total: Math.max(w.rows.length, 1),
        }}
        progress={w.rows.length > 0 ? w.done / w.rows.length : 0}
        action={{ icon: 'pain', label: t('ui.painButton'), onPress: () => w.openPain() }}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 140, gap: 8 }} className="px-gutter">
        {w.abandoned ? (
          <Banner
            tone="neutral"
            title={t('session2.abandoned', { count: w.done })}
            detail={t('session2.abandonedDetail')}
          />
        ) : w.phase === 'DELOAD' ? (
          <Banner
            tone="warning"
            title={t('session2.deloadTitle')}
            detail={t('session2.deloadDetail')}
          />
        ) : w.phase === 'ASSESSMENT' ? (
          <Banner
            tone="info"
            title={t('session2.assessTitle')}
            detail={t('session2.assessDetail')}
          />
        ) : w.readiness && w.readiness.signal !== 'NORMAL' ? (
          <Banner
            tone="warning"
            title={t(
              w.readiness.signal === 'REDUCED'
                ? 'session2.readinessReduced'
                : 'session2.readinessNoIncrease',
              { score: w.readiness.score },
            )}
          />
        ) : (
          <Text variant="bodySm" className="text-muted">
            {t('session2.listIntro')}
          </Text>
        )}

        {w.pending > 0 ? (
          <Banner
            tone="neutral"
            title={t('session2.pending', { count: w.pending })}
            detail={t('session2.pendingDetail')}
            action={{ label: t('today.retry'), onPress: w.retryPending }}
          />
        ) : null}

        {w.loading ? <Text variant="bodySm">{t('session.loading')}</Text> : null}

        {w.sections.map((section) => (
          <View key={`${section.type}-${section.exercises[0]?.exerciseId}`} className="gap-2">
            <SectionHeader
              title={t(`section.${section.type}`, { defaultValue: section.type })}
              meta={t('session2.exercisesAndSets', {
                exercises: section.exercises.length,
                sets: section.exercises.reduce((n, e) => n + e.sets.length, 0),
              })}
            />
            {section.exercises.map((exercise) => {
              const image = exerciseImage(exercise.exerciseId);
              const finished = exercise.done === exercise.sets.length;
              return (
                <ListRow
                  key={exercise.exerciseId}
                  title={w.name(exercise.exerciseId)}
                  meta={w.prescription(exercise)}
                  {...(image ? { image } : { icon: 'play' as const, tone: 'neutral' as const })}
                  {...(finished
                    ? { value: '✓' }
                    : exercise.done > 0
                      ? { value: `${exercise.done}/${exercise.sets.length}` }
                      : {})}
                  trailing={w.abandoned ? 'none' : 'chevron'}
                  {...(w.abandoned ? {} : { onPress: () => openFocus(exercise.index) })}
                />
              );
            })}
          </View>
        ))}

        {w.abandoned ? (
          <Button
            label={t('session2.toToday')}
            variant="secondary"
            onPress={() => router.replace('/')}
          />
        ) : null}
      </ScrollView>

      {w.rows.length > 0 && !w.abandoned ? (
        <View
          className="absolute right-0 bottom-0 left-0 bg-bg px-gutter pt-3"
          style={{ paddingBottom: insets.bottom + 8 }}
        >
          {allDone ? (
            <Button
              label={t('session.finish')}
              icon="done"
              loading={w.finish.isPending}
              onPress={() => w.finish.mutate()}
            />
          ) : (
            <Button
              label={w.done > 0 ? t('session2.resume') : t('session2.start')}
              icon="forward"
              onPress={() => openFocus(w.firstOpen?.index ?? 0)}
            />
          )}
        </View>
      ) : null}

      <Sheet
        open={askAbandon}
        onClose={() => setAskAbandon(false)}
        title={t('session2.abandonTitle')}
      >
        <View className="gap-3">
          <Text variant="bodySm" className="text-center">
            {t('session2.abandonBody', { count: w.done })}
          </Text>
          <Button
            label={t('session2.continue')}
            icon="forward"
            onPress={() => setAskAbandon(false)}
          />
          <Button
            label={t('session2.abandon')}
            variant="secondary"
            loading={w.abandon.isPending}
            onPress={() => w.abandon.mutate(undefined, { onSuccess: () => setAskAbandon(false) })}
          />
        </View>
      </Sheet>
    </View>
  );
}
