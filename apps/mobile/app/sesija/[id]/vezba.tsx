import {
  BottomDock,
  Button,
  ImageHero,
  ProgressRing,
  SetRow,
  type SetValues,
  Text,
} from '@complete-athlete/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { exerciseImage } from '../../../src/images';
import { haptic } from '../../../src/lib/haptics';
import { type SessionExercise, useWorkout } from '../../../src/session/use-workout';

const HERO = 440;
const REST_SEC = 150;

/**
 * C4 · fokus — one exercise at a time, over the whole screen. The photograph of the exercise
 * takes the top; under it only this exercise's sets. The rest timer lands over the photograph,
 * so the sets never move. Swiping or the dock moves to the next exercise; the back arrow returns
 * to the list, where done exercises carry a mark.
 */
export default function FocusRoute() {
  const { id, start } = useLocalSearchParams<{ id: string; start?: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<SetValues>({});
  const [restFrom, setRestFrom] = useState<Date | undefined>(undefined);
  const [page, setPage] = useState(() => Number(start ?? 0) || 0);
  const list = useRef<FlatList<SessionExercise>>(null);

  const w = useWorkout(id, () => {
    setOpen(null);
    setRestFrom(new Date());
  });

  const goTo = useCallback((index: number) => {
    list.current?.scrollToIndex({ index, animated: true });
    setPage(index);
  }, []);

  // The list arrives after the first render; land on the requested exercise once it is there.
  const landed = useRef(false);
  useEffect(() => {
    if (landed.current || w.exercises.length === 0) return;
    landed.current = true;
    const target = Math.min(Number(start ?? 0) || 0, w.exercises.length - 1);
    if (target > 0)
      setTimeout(() => list.current?.scrollToIndex({ index: target, animated: false }), 0);
  }, [w.exercises.length, start]);

  const allDone = w.rows.length > 0 && w.done === w.rows.length;

  const renderExercise = ({ item: exercise }: { item: SessionExercise }) => {
    const image = exerciseImage(exercise.exerciseId);
    const next = w.exercises.slice(exercise.index + 1).find((e) => e.done < e.sets.length);
    const isZone = exercise.sectionType === 'ZONE_2';
    const first = exercise.sets[0];
    const eyebrow = `${t(`section.${exercise.sectionType}`, { defaultValue: exercise.sectionType })} · ${t('session2.exerciseOf', { n: exercise.index + 1, total: w.exercises.length })}`;

    return (
      <View style={{ width }} className="flex-1 bg-bg">
        <ScrollView contentContainerStyle={{ paddingBottom: 160 }}>
          <View style={{ height: HERO }}>
            {image ? (
              <ImageHero
                source={image}
                height={HERO}
                eyebrow={eyebrow}
                eyebrowAs="plain"
                title={w.name(exercise.exerciseId)}
                titleSize="title"
                meta={w.prescription(exercise)}
                scrim={0.9}
                insetTop={insets.top}
                onBack={() => router.back()}
              />
            ) : (
              <PlainHero
                eyebrow={eyebrow}
                title={w.name(exercise.exerciseId)}
                meta={w.prescription(exercise)}
                insetTop={insets.top}
                onBack={() => router.back()}
              />
            )}
            <View
              className="absolute flex-row items-center gap-2"
              style={{ right: 16, top: insets.top + 18 }}
            >
              <View
                className="rounded-full px-3 py-1.5"
                style={{ backgroundColor: 'rgba(17,18,20,0.45)' }}
              >
                <Text variant="label" style={{ color: '#FFFFFF' }} tabular>
                  {t('session2.setsOf', { done: w.done, total: w.rows.length })}
                </Text>
              </View>
            </View>
            {!w.abandoned && !isZone && exercise.done < exercise.sets.length ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => w.openSwap(exercise.exerciseId)}
                className="absolute"
                style={{ right: 16, bottom: 24 }}
              >
                <Text variant="label" className="text-accent">
                  {t('session2.swap')}
                </Text>
              </Pressable>
            ) : null}
            {restFrom ? (
              <RestOverlay
                startedAt={restFrom}
                targetSec={REST_SEC}
                onSkip={() => setRestFrom(undefined)}
              />
            ) : null}
          </View>

          <View
            className="-mt-7 gap-2 rounded-t-[28px] bg-bg px-gutter pt-5"
            style={{ minHeight: 400 }}
          >
            {isZone && first ? (
              <Button
                label={first.completed ? `✓ ${t('session2.logAerobic')}` : t('session2.logAerobic')}
                variant={first.completed ? 'secondary' : 'primary'}
                disabled={first.completed || w.abandoned}
                onPress={() => w.openAerobic(exercise)}
              />
            ) : null}
            {(isZone ? [] : exercise.sets).map((row) => (
              <SetRow
                key={row.id}
                index={row.setIndex}
                state={
                  open === row.id
                    ? 'open'
                    : row.completed
                      ? 'done'
                      : w.abandoned
                        ? 'skipped'
                        : 'waiting'
                }
                planned={{
                  ...(row.plannedKg !== null ? { kg: row.plannedKg } : {}),
                  ...(row.plannedReps !== null ? { reps: row.plannedReps } : {}),
                }}
                values={
                  open === row.id
                    ? draft
                    : {
                        ...(row.actualKg !== null ? { kg: row.actualKg } : {}),
                        ...(row.actualReps !== null ? { reps: row.actualReps } : {}),
                        ...(row.rpe !== null ? { rpe: row.rpe } : {}),
                      }
                }
                {...(row.plannedRpeMax !== null ? { targetRpe: { max: row.plannedRpeMax } } : {})}
                {...(row.plannedKg === null ? { stepMode: 'none' as const } : {})}
                saving={w.log.isPending && open === row.id}
                {...(w.abandoned
                  ? {}
                  : {
                      onOpen: () => {
                        setOpen(row.id);
                        setDraft({
                          ...((row.actualKg ?? row.plannedKg)
                            ? { kg: row.actualKg ?? row.plannedKg ?? 0 }
                            : {}),
                          ...((row.actualReps ?? row.plannedReps)
                            ? { reps: row.actualReps ?? row.plannedReps ?? 0 }
                            : {}),
                          ...(row.rpe !== null ? { rpe: row.rpe } : {}),
                        });
                      },
                    })}
                onChange={setDraft}
                onConfirm={() => w.log.mutate({ setId: row.id, values: draft })}
                onPain={() => w.openPain({ exerciseId: exercise.exerciseId, setId: row.id })}
              />
            ))}

            {!w.abandoned ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => w.openPain()}
                className="mt-1 h-10 items-center justify-center rounded-row bg-surface active:opacity-80"
              >
                <Text variant="label" style={{ color: '#EF4444' }}>
                  {t('ui.painButton')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>

        {!w.abandoned ? (
          <View
            className="absolute right-0 bottom-0 left-0 px-gutter"
            style={{ paddingBottom: insets.bottom + 8 }}
          >
            {next ? (
              <BottomDock
                eyebrow={t('session2.next')}
                title={w.name(next.exerciseId)}
                meta={t('session2.setsLeft', { n: next.sets.length - next.done })}
                ring={{
                  value: w.done / Math.max(w.rows.length, 1),
                  label: String(next.sets.length),
                }}
                action={{
                  icon: 'forward',
                  label: t('common.continue'),
                  onPress: () => {
                    void haptic.tap();
                    goTo(next.index);
                  },
                }}
              />
            ) : (
              <BottomDock
                eyebrow={allDone ? t('session2.allDone') : t('session2.lastExercise')}
                title={t('session.finish')}
                meta={t('session2.setsOf', { done: w.done, total: w.rows.length })}
                ring={{ value: w.done / Math.max(w.rows.length, 1), label: String(w.done) }}
                action={{
                  icon: 'done',
                  label: t('session.finish'),
                  onPress: () => w.finish.mutate(),
                }}
              />
            )}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-bg">
      <FlatList
        ref={list}
        data={w.exercises}
        keyExtractor={(e) => e.exerciseId}
        renderItem={renderExercise}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          if (i !== page) {
            setPage(i);
            setOpen(null);
          }
        }}
        // Pages share the open set and the rest timer; a page off-screen must stay alive so the
        // timer keeps counting when the athlete peeks at the next exercise.
        windowSize={3}
        initialNumToRender={2}
      />
      {w.loading ? (
        <View className="absolute inset-0 items-center justify-center">
          <Text variant="bodySm">{t('session.loading')}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** The hero when there is no photograph yet: the same words on the plain background. */
function PlainHero({
  eyebrow,
  title,
  meta,
  insetTop,
  onBack,
}: {
  eyebrow: string;
  title: string;
  meta: string;
  insetTop: number;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View className="flex-1 justify-end bg-surface px-gutter pb-6">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        onPress={onBack}
        className="absolute h-11 w-11 items-center justify-center rounded-full bg-raised"
        style={{ left: 16, top: insetTop + 12 }}
      >
        <Text variant="label">←</Text>
      </Pressable>
      <Text variant="caption" className="mb-1 text-center text-muted">
        {eyebrow}
      </Text>
      <Text variant="title" className="text-center">
        {title}
      </Text>
      {meta ? (
        <Text variant="bodySm" className="mt-1 text-center text-muted">
          {meta}
        </Text>
      ) : null}
    </View>
  );
}

function mmss(total: number): string {
  const s = Math.max(0, Math.round(total));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * The rest, drawn over the photograph: a ring with the time left, a line with the target and
 * „Preskoči". Time is read from the clock, never accumulated from ticks — the phone locks
 * between sets, and a counter that only advances while the screen is on comes back wrong.
 */
function RestOverlay({
  startedAt,
  targetSec,
  onSkip,
}: {
  startedAt: Date;
  targetSec: number;
  onSkip: () => void;
}) {
  const { t } = useTranslation();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  const elapsed = (now - startedAt.getTime()) / 1000;
  const left = targetSec - elapsed;
  const over = left <= 0;
  const buzzed = useRef(false);
  useEffect(() => {
    if (over && !buzzed.current) {
      buzzed.current = true;
      void haptic.restDone();
    }
  }, [over]);

  return (
    <Pressable
      accessibilityRole="timer"
      onPress={onSkip}
      className="absolute inset-0 items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
    >
      <View className="items-center justify-center">
        <ProgressRing
          value={Math.min(1, elapsed / targetSec)}
          size={168}
          stroke={12}
          color={over ? '#84CC16' : '#F97316'}
        />
        <Text
          variant="display"
          tabular
          className="absolute"
          style={{ color: over ? '#84CC16' : '#FFFFFF' }}
        >
          {over ? `+${mmss(-left)}` : mmss(left)}
        </Text>
      </View>
      <Text variant="bodySm" className="mt-3" style={{ color: 'rgba(255,255,255,0.8)' }}>
        {t('session2.restOf', { time: mmss(targetSec) })} · {t('common.skip')}
      </Text>
    </Pressable>
  );
}
