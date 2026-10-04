import {
  Chip,
  formatKg,
  formatRpe,
  ListRow,
  SectionHeader,
  Skeleton,
  StatTile,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { workouts } from '../../src/api/endpoints';
import { keys, staleness } from '../../src/api/queries';
import { exerciseNames } from '../../src/content/exercises';
import { weekdayShort } from '../../src/lib/dates';

/**
 * D3 — one workout from the diary: check-in and decision count on top, then every set as it was
 * logged, and under each exercise the decision the engine took, in one chip and one sentence.
 */
export default function DiaryWorkoutRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const lang = i18n.language === 'en' ? 'en' : 'sr';

  const detail = useQuery({
    queryKey: [...keys.workout(id), 'detail'],
    queryFn: () => workouts.detail(id),
    enabled: !!id,
    staleTime: staleness.history,
  });
  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    staleTime: staleness.content,
  });
  const name = (exId: string) => names.data?.[exId]?.[lang] ?? exId;

  const d = detail.data;
  const checkIn = d?.workout.checkIn;
  const sum = checkIn
    ? checkIn.sleep + checkIn.energy + checkIn.soreness + checkIn.stress + checkIn.motivation
    : undefined;
  const decisions = d?.decisions ?? [];
  const up = decisions.filter(
    (x) => x.action === 'INCREASE' || x.action === 'PROGRESS_LEVEL',
  ).length;
  const frozen = decisions.filter((x) => x.action === 'PAIN_FLOW' || x.action === 'DEFER').length;

  // Sets grouped the way the session read: section, then exercise.
  const sections: {
    type: string;
    exercises: { exerciseId: string; sets: NonNullable<typeof d>['sets'] }[];
  }[] = [];
  for (const s of d?.sets ?? []) {
    let sec = sections.at(-1);
    if (!sec || sec.type !== s.sectionType) {
      sec = { type: s.sectionType, exercises: [] };
      sections.push(sec);
    }
    let ex = sec.exercises.at(-1);
    if (!ex || ex.exerciseId !== s.exerciseId) {
      ex = { exerciseId: s.exerciseId, sets: [] };
      sec.exercises.push(ex);
    }
    ex.sets.push(s);
  }
  const title = d
    ? `${d.workout.sessionId} · ${weekdayShort(d.workout.plannedOn, lang)} ${Number(d.workout.plannedOn.slice(8, 10))}. ${Number(d.workout.plannedOn.slice(5, 7))}.`
    : '';

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={title} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 16 }}
      >
        {detail.isPending ? <Skeleton height={260} /> : null}
        {d ? (
          <View className="flex-row gap-3">
            <StatTile
              label={t('checkin.title')}
              value={sum !== undefined ? `${sum} / 25` : '—'}
              {...(checkIn
                ? { note: t('diary.checkInNote', { sleep: checkIn.sleep, energy: checkIn.energy }) }
                : { note: t('diary.noCheckIn') })}
            />
            <StatTile
              label={t('diary.decisions')}
              value={t('diary.decisionCount', { n: decisions.length })}
              note={t('diary.decisionNote', { up, frozen })}
            />
          </View>
        ) : null}

        {sections.map((sec) => (
          <View key={`${sec.type}-${sec.exercises[0]?.exerciseId}`}>
            <SectionHeader
              title={t(`section.${sec.type}`, { defaultValue: sec.type })}
              meta={t('today.sets', {
                count: sec.exercises.reduce((n, e) => n + e.sets.length, 0),
              })}
            />
            {sec.exercises.map((ex) => {
              const decision = decisions.find((x) => x.exerciseId === ex.exerciseId);
              return (
                <View key={ex.exerciseId} className="mb-3 gap-1">
                  <Text variant="subheading">{name(ex.exerciseId)}</Text>
                  <View>
                    {ex.sets.map((s) => (
                      <ListRow
                        key={s.id}
                        title={`${t('ui.set')} ${s.setIndex}${s.plannedExerciseId && s.plannedExerciseId !== s.exerciseId ? ` · ${t('diary.swapped')}` : ''}`}
                        meta={
                          s.rpe !== null
                            ? `RPE ${formatRpe(s.rpe)}${s.note ? ` · ${s.note}` : ''}`
                            : s.completed
                              ? t('diary.noRpe')
                              : t('diary.notLogged')
                        }
                        value={
                          s.completed
                            ? `${s.actualKg !== null ? `${formatKg(s.actualKg)} × ` : ''}${s.actualReps ?? (s.actualSeconds !== null ? `${s.actualSeconds} s` : '—')}`
                            : '—'
                        }
                        trailing="none"
                      />
                    ))}
                  </View>
                  {decision ? (
                    <View className="flex-row items-center gap-2 pt-1">
                      <Chip
                        tone={
                          decision.action === 'INCREASE' || decision.action === 'PROGRESS_LEVEL'
                            ? 'accent'
                            : decision.action === 'PAIN_FLOW' || decision.action === 'DEFER'
                              ? 'danger'
                              : 'neutral'
                        }
                        selected
                        label={
                          decision.nextKg !== undefined
                            ? t('diary.risesTo', { kg: formatKg(decision.nextKg) })
                            : t(`sessionEnd.action.${decision.action}`, {
                                defaultValue: decision.action,
                              })
                        }
                      />
                      <Text variant="bodySm" className="flex-1">
                        {decision.reason}
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}

        {d ? (
          <View className="gap-2 rounded-xl bg-surface p-4">
            <Text variant="subheading">{t('diary.fixTitle')}</Text>
            <Text variant="bodySm">{t('diary.fixBody')}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
