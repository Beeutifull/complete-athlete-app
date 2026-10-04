import {
  Banner,
  Button,
  EmptyState,
  ImageHero,
  ListRow,
  MetricTile,
  PhotoCard,
  ProgressRing,
  SkeletonRow,
  StatTrio,
  Text,
} from '@complete-athlete/ui';
import { useTranslation } from 'react-i18next';
import { type ImageSourcePropType, View } from 'react-native';
import Animated, { useAnimatedRef, useScrollViewOffset } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { exerciseImage, screenImage, sessionImage } from '../images';

/**
 * Danas — the screen the app is opened for.
 *
 * It takes its data as props and fetches nothing: the container above it talks to the API. The
 * screen has five faces (C1 in Figma): a session day, a rest day, a finished plan, no plan yet,
 * and the last known day when the server cannot be reached. Each is a photograph or a short
 * header, then a panel that rides up over the photograph's lower edge.
 *
 * **Safety changes the layout.** A pain question or a reminder shrinks the hero and lands
 * directly under it; the thing owed an answer is never pushed below the fold.
 */
export interface TodayData {
  date: string;
  week: { index: number; blockId: string; kind: string; calendar: number; repeated: boolean };
  schedule: { next: string | null; planned: { sessionId: string; day: string }[] } | null;
  workout: { id: string; sessionId: string; status: string } | null;
  session: {
    template: { program: string; session: string };
    phase: string;
    sections: { type: string; slots: Slot[] }[];
  } | null;
  plannedSets: number;
  painQuestions: {
    joint: string;
    kind: string;
    question: string;
    options: { id: string; label: string }[];
  }[];
  fatigue: {
    score: number;
    level: number;
    message: string;
    signals: string[];
    deload: { status: string; reason: string } | null;
  } | null;
  gates: { id: string; open: boolean; reason: string }[];
  reminders: { text: string }[];
  notice: { message: string; weeksDone: number; startedOn: string } | null;
  aerobic: { minutes: Record<string, number>; reason: string } | null;
}

export interface Slot {
  exerciseId: string;
  sets?: number;
  reps?: number | [number, number];
  loadKg?: number;
  rpeTarget?: { min?: number; max?: number };
  restSec?: number;
  perSide?: boolean;
  minutes?: number;
}

/** What the container adds from other calls; all optional so the screen degrades quietly. */
export interface TodayExtras {
  /** Minutes the template plans for today's session. */
  sessionMinutes?: number;
  /** Zone 2 this week: done and planned minutes. */
  zone2?: { minutes: number; planned: number | null };
  /** Squat e1RM first and last, for the finished-plan tiles. */
  e1rm?: { exerciseId: string; first: number; last: number };
  zone2First?: number;
  /** Whether an assessment exists — decides what „no plan" offers. */
  hasAssessment?: boolean;
  /** Minimum hours between strength sessions, from the template. */
  minStrengthHours?: number;
}

export interface TodayScreenProps {
  data: TodayData | null;
  extras?: TodayExtras;
  loading?: boolean;
  /** The server could not be reached; `data` may still hold the last known day. */
  offline?: boolean;
  error?: string | null;
  /** No plan yet (404). */
  noPlan?: boolean;
  /** A plan is assigned but starts later (409): the date it opens, written out. */
  startsOn?: string | undefined;
  exerciseName: (id: string) => string;
  /** Day and date, already written out: „Četvrtak · 17. septembar". */
  dayLabel: string;
  /** Weekday name for a schedule day code, in the app's language. */
  dayName: (code: string) => string;
  /** A bare API date written out: „21. septembar". */
  formatDate: (iso: string) => string;
  onStart?: () => void;
  onAnswerPain?: (joint: string, answer: string) => void;
  onDeload?: (action: 'ACCEPT' | 'DEFER') => void;
  onOpenGates?: () => void;
  onOpenWeek?: () => void;
  onOpenBody?: () => void;
  onRetry?: () => void;
  onStartAssessment?: () => void;
  onChoosePlan?: () => void;
}

/** Sections that carry the session's point; warmups and cooldowns are read inside the session. */
const HEADLINE = new Set(['MAIN_STRENGTH', 'SKILL', 'POWER', 'CALISTHENICS', 'ZONE_2']);
const HERO_TALL = 340;
const HERO_SHORT = 216;

export function TodayScreen({
  data,
  extras = {},
  loading,
  offline,
  error,
  noPlan,
  startsOn,
  exerciseName,
  dayLabel,
  dayName,
  formatDate,
  onStart,
  onAnswerPain,
  onDeload,
  onOpenGates,
  onOpenWeek,
  onOpenBody,
  onRetry,
  onStartAssessment,
  onChoosePlan,
}: TodayScreenProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useScrollViewOffset(scrollRef);

  const slots =
    data?.session?.sections.filter((s) => HEADLINE.has(s.type)).flatMap((s) => s.slots) ?? [];
  const main =
    data?.session?.sections.find((s) => s.type === 'MAIN_STRENGTH')?.slots[0] ?? slots[0];
  const alerts = (data?.painQuestions.length ?? 0) + (data?.reminders.length ?? 0);
  const openGates = data?.gates.filter((g) => g.open).length ?? 0;

  const line = (slot: Slot): string => {
    const parts: string[] = [];
    if (slot.sets !== undefined && slot.reps !== undefined) {
      const reps = Array.isArray(slot.reps) ? `${slot.reps[0]}–${slot.reps[1]}` : slot.reps;
      parts.push(`${slot.sets}×${reps}${slot.perSide ? ` ${t('units.perSide')}` : ''}`);
    } else if (slot.minutes !== undefined) parts.push(`${slot.minutes} ${t('units.min')}`);
    if (slot.loadKg !== undefined) parts.push(`${String(slot.loadKg).replace('.', ',')} kg`);
    if (slot.rpeTarget?.max !== undefined)
      parts.push(`RPE ≤ ${String(slot.rpeTarget.max).replace('.', ',')}`);
    return parts.join(' · ');
  };

  const sessionName = (id: string) => t(`session.${id}`, { defaultValue: id });

  // ---- which face
  const face: 'loading' | 'noPlan' | 'upcoming' | 'done' | 'rest' | 'session' =
    loading && !data
      ? 'loading'
      : startsOn
        ? 'upcoming'
        : noPlan || (!data && !loading)
          ? 'noPlan'
          : data?.notice
            ? 'done'
            : !data?.workout || !data.session
              ? 'rest'
              : 'session';

  // ---- hero
  let hero: {
    source?: ImageSourcePropType | undefined;
    eyebrow: string;
    title: string;
    meta?: string | undefined;
    height: number;
  };
  if (face === 'session' && data?.session) {
    hero = {
      source: sessionImage(slots.map((s) => s.exerciseId)),
      eyebrow: dayLabel,
      title: sessionName(data.session.template.session),
      height: alerts > 0 || offline ? HERO_SHORT : HERO_TALL,
    };
  } else if (face === 'rest' && data) {
    const next = data.schedule?.next;
    const nextDay = data.schedule?.planned.find((p) => p.sessionId === next)?.day;
    hero = {
      source: screenImage('restDay'),
      eyebrow: dayLabel,
      title: t('today.restDay'),
      ...(next
        ? { meta: t('today.nextSession', { day: nextDay ? dayName(nextDay) : '', session: next }) }
        : {}),
      height: HERO_TALL,
    };
  } else if (face === 'done' && data?.notice) {
    hero = {
      source: screenImage('planDone'),
      eyebrow: t('today.weekDone', { index: data.notice.weeksDone }),
      title: t('today.planDone'),
      meta: t('today.since', { from: formatDate(data.notice.startedOn) }),
      height: HERO_TALL,
    };
  } else {
    hero = {
      eyebrow: dayLabel,
      title: face === 'noPlan' ? t('today.noPlan') : '',
      height: HERO_SHORT,
    };
  }

  const zone = extras.zone2;
  const zoneRatio = zone?.planned ? Math.min(zone.minutes / zone.planned, 1) : 0;

  return (
    <View className="flex-1 bg-bg">
      <Animated.ScrollView
        ref={scrollRef}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {hero.source ? (
          <ImageHero
            source={hero.source}
            height={hero.height}
            insetTop={insets.top}
            eyebrow={hero.eyebrow}
            eyebrowAs="plain"
            title={hero.title}
            {...(hero.meta ? { meta: hero.meta } : {})}
            scrollY={scrollY}
            scrim={0.62}
          >
            {face === 'session' && data ? (
              <View className="pb-6">
                <StatTrio
                  items={[
                    {
                      value: extras.sessionMinutes ? `≈ ${extras.sessionMinutes} min` : '—',
                      label: t('today.duration'),
                    },
                    { value: String(slots.length), label: t('today.exercises') },
                    { value: String(data.plannedSets), label: t('today.setsLabel') },
                  ]}
                />
              </View>
            ) : null}
          </ImageHero>
        ) : (
          <View
            className="px-gutter pb-12"
            style={{
              paddingTop: insets.top + 24,
              minHeight: face === 'session' ? HERO_SHORT + insets.top : undefined,
            }}
          >
            <Text variant="caption" className="text-center">
              {hero.eyebrow}
            </Text>
            <Text variant="display" className="mt-1 text-center">
              {hero.title || (face === 'loading' ? '' : hero.title)}
            </Text>
            {offline ? (
              <Text variant="bodySm" className="text-center">
                {t('today.lastKnown')}
              </Text>
            ) : null}
            {/* Until the photograph of the main exercise exists, the three numbers still open the day. */}
            {face === 'session' && data ? (
              <View className="pt-6">
                <StatTrio
                  items={[
                    {
                      value: extras.sessionMinutes ? `≈ ${extras.sessionMinutes} min` : '—',
                      label: t('today.duration'),
                    },
                    { value: String(slots.length), label: t('today.exercises') },
                    { value: String(data.plannedSets), label: t('today.setsLabel') },
                  ]}
                />
              </View>
            ) : null}
          </View>
        )}

        <View className="-mt-6 min-h-[420px] gap-4 rounded-t-[28px] bg-bg px-gutter pt-5">
          {offline ? (
            <Banner
              tone="neutral"
              title={t('today.noServer')}
              detail={t('today.offlineDetail')}
              {...(onRetry ? { action: { label: t('today.retry'), onPress: onRetry } } : {})}
            />
          ) : null}
          {error && !offline ? (
            <Banner
              tone="danger"
              title={t('today.noServer')}
              detail={error}
              {...(onRetry ? { action: { label: t('today.retry'), onPress: onRetry } } : {})}
            />
          ) : null}

          {/* What the athlete owes an answer to — first on the panel, always visible. */}
          {data?.painQuestions.map((q) => (
            <Banner
              key={q.joint}
              tone="warning"
              title={q.question}
              detail={q.options.map((o) => o.label).join(' · ')}
              {...(onAnswerPain && q.options[0]
                ? {
                    action: {
                      label: t('today.answer'),
                      onPress: () => onAnswerPain(q.joint, q.options[0]?.id ?? ''),
                    },
                  }
                : {})}
            />
          ))}
          {data?.reminders.map((r) => (
            <Banner key={r.text} tone="info" title={r.text} />
          ))}
          {data?.fatigue && data.fatigue.level > 0 ? (
            <Banner
              tone={data.fatigue.level >= 2 ? 'warning' : 'neutral'}
              title={data.fatigue.message}
              {...(data.fatigue.signals.length > 0
                ? { detail: data.fatigue.signals.join(' · ') }
                : {})}
              {...(data.fatigue.deload?.status === 'PROPOSED' && onDeload
                ? { action: { label: t('today.acceptDeload'), onPress: () => onDeload('ACCEPT') } }
                : {})}
            />
          ) : null}

          {face === 'loading' ? (
            <View className="gap-2">
              <SkeletonRow />
              <SkeletonRow />
            </View>
          ) : null}

          {face === 'upcoming' && startsOn ? (
            <>
              <EmptyState
                icon="calendar"
                title={t('today.upcomingTitle', { date: startsOn })}
                detail={t('today.upcomingDetail')}
              />
              <Button
                label={t('plan.viewPlan')}
                icon="forward"
                variant="secondary"
                onPress={onChoosePlan}
              />
            </>
          ) : null}

          {face === 'noPlan' ? (
            <>
              <EmptyState
                icon="calendar"
                title={extras.hasAssessment ? t('today.noPlanChoose') : t('today.noPlanTitle')}
                detail={
                  extras.hasAssessment ? t('today.noPlanChooseDetail') : t('today.noPlanDetail')
                }
              />
              <Button
                label={extras.hasAssessment ? t('today.choosePlan') : t('today.startAssessment')}
                icon="forward"
                onPress={extras.hasAssessment ? onChoosePlan : onStartAssessment}
              />
            </>
          ) : null}

          {face === 'done' && data?.notice ? (
            <>
              <View className="flex-row gap-3">
                {extras.e1rm ? (
                  <MetricTile
                    tone="accent"
                    icon="barbell"
                    label={t('today.e1rmTile', { name: exerciseName(extras.e1rm.exerciseId) })}
                    value={`${extras.e1rm.last >= extras.e1rm.first ? '+' : ''}${Math.round(((extras.e1rm.last - extras.e1rm.first) / extras.e1rm.first) * 100)}`}
                    unit="%"
                    note={`${extras.e1rm.first} → ${extras.e1rm.last} kg`}
                  />
                ) : null}
                {zone ? (
                  <MetricTile
                    tone="dark"
                    icon="cardio"
                    label="Zone 2"
                    value={String(zone.minutes)}
                    unit={t('today.minPerWeek')}
                    {...(extras.zone2First !== undefined
                      ? { note: t('today.fromStart', { n: extras.zone2First }) }
                      : {})}
                  />
                ) : null}
              </View>
              <Button label={t('today.reassess')} icon="forward" onPress={onStartAssessment} />
              <Text variant="bodySm" className="text-center">
                {t('today.reassessNote')}
              </Text>
            </>
          ) : null}

          {face === 'rest' && data ? (
            <>
              <StatTrio
                items={[
                  { value: String(data.schedule?.planned.length ?? 0), label: t('today.thisWeek') },
                  {
                    value: zone ? `${zone.minutes} min` : '—',
                    label: zone?.planned ? t('today.zone2Of', { planned: zone.planned }) : 'Zone 2',
                  },
                  { value: `${extras.minStrengthHours ?? 48} h`, label: t('today.strengthGap') },
                ]}
              />
              <Banner tone="info" title={t('today.restTitle')} detail={t('today.restDayDetail')} />
              <ListRow
                title={t('today.morningWeight')}
                meta={t('today.morningWeightMeta')}
                value={t('today.logIt')}
                trailing="chevron"
                {...(onOpenBody ? { onPress: onOpenBody } : {})}
              />
            </>
          ) : null}

          {face === 'session' && data?.session && data.workout ? (
            <>
              {main ? (
                <PhotoCard
                  source={exerciseImage(main.exerciseId)}
                  tag={t('today.weekPhase', {
                    index: data.week.index,
                    phase: t(`phase.${data.session.phase}`, {
                      defaultValue: data.session.phase.toLowerCase(),
                    }),
                  })}
                  title={`${exerciseName(main.exerciseId)}${main.sets && main.reps ? ` · ${main.sets} × ${Array.isArray(main.reps) ? main.reps.join('–') : main.reps}` : ''}${main.loadKg ? ` · ${String(main.loadKg).replace('.', ',')} kg` : ''}`}
                  meta={`${t('today.mainExercise')}${main.rpeTarget?.max ? ` · RPE ≤ ${String(main.rpeTarget.max).replace('.', ',')}` : ''}`}
                  {...(onStart ? { onPlay: onStart } : {})}
                />
              ) : null}

              <View className="gap-2">
                {slots.map((slot) => {
                  const thumb = exerciseImage(slot.exerciseId);
                  return (
                    <ListRow
                      key={`${slot.exerciseId}-${slot.sets}-${slot.loadKg}`}
                      title={exerciseName(slot.exerciseId)}
                      meta={line(slot)}
                      trailing="none"
                      icon="strength"
                      tone="accent"
                      {...(thumb ? { image: thumb } : {})}
                    />
                  );
                })}
              </View>

              <Button
                label={
                  offline
                    ? t('today.startOffline')
                    : data.workout.status === 'IN_PROGRESS'
                      ? t('today.continueWorkout')
                      : t('today.startWorkout')
                }
                icon="forward"
                variant={offline ? 'secondary' : 'primary'}
                disabled={offline}
                {...(onStart ? { onPress: onStart } : {})}
              />

              {zone ? (
                <View className="flex-row items-center gap-3.5 rounded-xl bg-surface px-4 py-3">
                  <ProgressRing
                    value={zoneRatio}
                    label={`${Math.round(zoneRatio * 100)}%`}
                    size={64}
                    stroke={6}
                  />
                  <View className="flex-1 gap-0.5">
                    <Text variant="label">
                      {zone.planned
                        ? t('today.zone2Line', { done: zone.minutes, planned: zone.planned })
                        : `Zone 2 · ${zone.minutes} min`}
                    </Text>
                    {data.aerobic?.reason ? (
                      <Text variant="bodySm">{data.aerobic.reason}</Text>
                    ) : null}
                  </View>
                </View>
              ) : null}

              <ListRow
                title={t('today.weekOverview', { index: data.week.index })}
                icon="calendar"
                tone="blue"
                trailing="chevron"
                {...(onOpenWeek ? { onPress: onOpenWeek } : {})}
              />
              {data.gates.length > 0 ? (
                <ListRow
                  title={t('today.gates')}
                  meta={t('today.gatesOpen', { open: openGates, total: data.gates.length })}
                  icon={openGates > 0 ? 'doneCircle' : 'locked'}
                  tone={openGates > 0 ? 'green' : 'neutral'}
                  trailing="chevron"
                  {...(onOpenGates ? { onPress: onOpenGates } : {})}
                />
              ) : null}
            </>
          ) : null}
        </View>
      </Animated.ScrollView>
    </View>
  );
}
