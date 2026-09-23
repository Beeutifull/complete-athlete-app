import {
  Banner,
  Button,
  formatKg,
  formatRpe,
  MetricTile,
  OptionRow,
  ProgressBar,
  ProgressRing,
  Skeleton,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assessments } from '../../../src/api/endpoints';
import { keys } from '../../../src/api/queries';
import { assemble } from '../../../src/assessment/assemble';
import type { Draft } from '../../../src/assessment/draft';
import { useAssessmentDraft } from '../../../src/assessment/draft';
import { MOVEMENTS } from '../../../src/assessment/movements';
import { useSession } from '../../../src/auth/session';

/**
 * B2 · Korak 9 → B3 — the draft goes to the server once, whole, and what comes back is the
 * result: training status, e1RM per exercise with its source, Zone 2, what the movement tests
 * found, ladder levels. Every number says where it came from; none is a grade.
 *
 * Opened again later, with no draft to send, the screen shows the latest saved assessment.
 */
type Result = Awaited<ReturnType<typeof assessments.create>>;

/** Top level of each ladder, as the engine's derive.ts assigns them (document 11 §9). */
const LADDER_MAX: Record<string, number> = { pull_up: 8, hang: 3, l_sit: 4, dip: 5, push_up: 4 };
const ladderMax = (id: string) => LADDER_MAX[id] ?? 5;

export default function ResultRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId, timezone } = useSession();
  const { draft, ready, lastSent, clear } = useAssessmentDraft();
  const queryClient = useQueryClient();

  const hasDraft = draft.strength.length > 0 || Object.keys(draft.answers).length > 0;
  const assembled = assemble(draft, timezone);

  const send = useMutation({
    mutationFn: () => {
      if (!athleteId || !assembled.body) throw new Error('nothing to send');
      return assessments.create(athleteId, assembled.body);
    },
    onSuccess: () => {
      clear();
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
    },
  });

  const latest = useQuery({
    queryKey: [...keys.athlete(athleteId ?? ''), 'assessment', 'latest'],
    queryFn: () => assessments.latest(athleteId ?? ''),
    enabled: !!athleteId && ready && !hasDraft,
  });

  // Send once, as soon as the draft is loaded and complete.
  useEffect(() => {
    if (ready && hasDraft && assembled.body && send.isIdle) send.mutate();
  }, [ready, hasDraft, assembled.body, send]);

  const result: Result | undefined = send.data ?? (latest.data as Result | undefined);

  // The draft is cleared the moment the server accepts it; the notes under the numbers
  // („rampa · 82,5 × 6 · RPE 7,5") still need what was sent, so the provider keeps that copy.
  const shown = hasDraft ? draft : (lastSent ?? draft);
  const rampNote = (exerciseId: string) => {
    const s = shown.strength.find((x) => x.exerciseId === exerciseId);
    return s
      ? t('assessment.result.rampNote', { kg: formatKg(s.kg), reps: s.reps, rpe: formatRpe(s.rpe) })
      : t('assessment.result.fromRamp');
  };

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('assessment.result.title')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 16, gap: 20 }}
      >
        {hasDraft && assembled.missing.length > 0 ? (
          <Banner
            tone="warning"
            title={t('assessment.result.missing')}
            detail={assembled.missing.map((m) => t(`assessment.result.step.${m}`)).join(' · ')}
            action={{ label: t('common.back'), onPress: () => router.back() }}
          />
        ) : null}

        {send.isError ? (
          <Banner
            tone="danger"
            title={t('assessment.result.sendFailed')}
            detail={t('assessment.result.draftKept')}
            action={{ label: t('common.retry'), onPress: () => send.mutate() }}
          />
        ) : null}

        {!result && (send.isPending || latest.isPending) ? (
          <View className="gap-3 pt-4">
            <Skeleton height={140} />
            <Skeleton height={38} />
            <Skeleton height={148} />
          </View>
        ) : null}

        {result ? <ResultBody result={result} draft={shown} rampNote={rampNote} /> : null}

        {result ? (
          <Button
            label={t('assessment.result.choosePlan')}
            icon="forward"
            onPress={() => router.push('/podesavanje/plan')}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

function ResultBody({
  result,
  draft,
  rampNote,
}: {
  result: Result;
  draft: Draft;
  rampNote: (id: string) => string;
}) {
  const { t } = useTranslation();
  const d = result.derived;
  const e1rm = Object.entries(d.e1rm);
  const movement = (draft.movement ?? {}) as Record<string, unknown>;
  const findings = MOVEMENTS.flatMap((m) => {
    if (m.kind !== 'result') return [];
    const v = m.side
      ? (movement[m.field] as Record<string, unknown> | undefined)?.[m.side]
      : movement[m.field];
    return v === 'LIMITED' || v === 'PAIN' ? [{ id: m.id, outcome: v }] : [];
  });
  const passed = MOVEMENTS.filter((m) => m.kind === 'result').length - findings.length;
  const total = MOVEMENTS.filter((m) => m.kind === 'result').length;
  const zone = d.zone2;
  const ae = draft.aerobic ?? {};
  const drift =
    typeof ae.hrFirstHalf === 'number' && typeof ae.hrSecondHalf === 'number'
      ? Math.round(((ae.hrSecondHalf - ae.hrFirstHalf) / ae.hrFirstHalf) * 100)
      : undefined;
  const skills = Object.entries(d.skillLevels);
  // The tile shows the pull-up ladder — the one the kit names; the list under it shows all.
  const headline = skills
    .filter(([id]) => id === 'pull_up')
    .concat(skills.filter(([id]) => id !== 'pull_up'));

  return (
    <>
      <View className="items-center pt-2">
        <ProgressRing
          value={total ? passed / total : 0}
          label={`${passed}/${total}`}
          size={140}
          stroke={14}
        />
      </View>
      <View className="gap-2">
        <Text variant="title" className="text-center">
          {t(`assessment.result.status.${d.trainingStatus}`)}
        </Text>
        <Text variant="bodySm" className="text-center">
          {t(`assessment.result.statusDetail.${d.trainingStatus}`, {
            weeks: d.retrainingWeeks ?? 0,
          })}
        </Text>
      </View>

      {e1rm.length > 0 || skills.length > 0 ? (
        <View className="gap-3">
          {chunk(
            [
              ...e1rm.map(([id, v], i) => ({
                key: id,
                tile: (
                  <MetricTile
                    key={id}
                    label={t(`assessment.exercise.${id}`, { defaultValue: id })}
                    value={String(v)}
                    unit="kg"
                    note={rampNote(id)}
                    icon="barbell"
                    tone={i === 0 ? 'accent' : 'dark'}
                  />
                ),
              })),
              ...headline.slice(0, 1).map(([id, lvl]) => ({
                key: `s-${id}`,
                tile: (
                  <MetricTile
                    key={`s-${id}`}
                    label={t(`assessment.skill.${id}`, { defaultValue: id })}
                    value={String(lvl)}
                    unit={t('assessment.result.level')}
                    note={t('assessment.result.ladderNote', { max: ladderMax(id) })}
                    icon="pull_up_bar"
                    tone="info"
                  />
                ),
              })),
            ],
            2,
          ).map((row, i) => (
            <View key={String(i)} className="flex-row gap-3">
              {row.map((x) => x.tile)}
              {row.length < 2 ? <View className="flex-1" /> : null}
            </View>
          ))}
        </View>
      ) : null}

      {zone ? (
        <View className="flex-row items-center gap-3.5 rounded-xl bg-surface px-4 py-3">
          <ProgressRing
            value={drift !== undefined ? Math.min(Math.abs(drift) / 10, 1) : 0}
            label={drift !== undefined ? `${drift} %` : '—'}
            size={64}
            stroke={6}
          />
          <View className="flex-1 gap-0.5">
            <Text variant="subheading">
              {t('assessment.result.zone2', { floor: zone.hrFloor, ceiling: zone.hrCeiling })}
            </Text>
            <Text variant="bodySm">
              {drift !== undefined
                ? t('assessment.result.zone2Note', {
                    hr1: ae.hrFirstHalf,
                    hr2: ae.hrSecondHalf,
                    drift,
                  })
                : t('assessment.result.zone2NoHr')}
            </Text>
          </View>
        </View>
      ) : null}

      {findings.length > 0 || d.flags.restrictions.length > 0 ? (
        <View className="gap-2">
          <Text variant="label">{t('assessment.result.fromMovement')}</Text>
          {findings.map((f) => (
            <OptionRow
              key={f.id}
              label={t(`assessment.movement.${f.id}.title`)}
              detail={t(`assessment.result.finding.${f.outcome}`)}
              icon={f.outcome === 'PAIN' ? 'close' : 'minus'}
              tone={f.outcome === 'PAIN' ? 'red' : 'yellow'}
              value=""
            />
          ))}
          {d.flags.restrictions.map((r) => (
            <OptionRow
              key={r}
              label={t(`profile.restriction.${r}`, { defaultValue: r })}
              detail={t('assessment.result.restrictionNote')}
              icon="locked"
              tone="accent"
              value=""
            />
          ))}
        </View>
      ) : null}

      {skills.length > 0 ? (
        <View className="gap-2">
          <Text variant="label">{t('assessment.result.ladders')}</Text>
          <View className="gap-2.5 rounded-xl bg-surface p-4">
            {skills.map(([id, lvl]) => (
              <View key={id} className="flex-row items-center gap-3">
                <Text variant="label" className="w-16">
                  {t(`assessment.skill.${id}`, { defaultValue: id })}
                </Text>
                <View className="flex-1">
                  <ProgressBar value={lvl / 5} />
                </View>
                <Text variant="caption" className="w-24 text-right">
                  {t('assessment.result.levelOf', { level: lvl })}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </>
  );
}

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}
