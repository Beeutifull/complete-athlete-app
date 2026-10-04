import type { assessments } from '../api/endpoints';
import { todayIn } from '../lib/dates';
import type { Draft } from './draft';

export type AssessmentBody = Parameters<typeof assessments.create>[1];
type Movement = AssessmentBody['movement'];
type Result = Movement['deepSquat'];

/**
 * Turns the loose draft into the strict request the API validates. Returns the body, or the
 * list of things still missing — the screen sends the athlete back to that step instead of
 * guessing a value. A guessed test result would become a plan parameter.
 */
export function assemble(
  draft: Draft,
  timezone: string,
): { body: AssessmentBody; missing: [] } | { body: null; missing: string[] } {
  const missing: string[] = [];
  const a = draft.answers;
  const num = (id: string) => (typeof a[id] === 'number' ? (a[id] as number) : undefined);
  const str = (id: string) => (typeof a[id] === 'string' ? (a[id] as string) : undefined);

  // ---- body
  if (!draft.body?.weightKg || !draft.body.waistCm) missing.push('telo');

  // ---- movement
  const m = (draft.movement ?? {}) as Record<string, unknown>;
  const result = (v: unknown): Result | undefined =>
    v === 'PASS' || v === 'LIMITED' || v === 'PAIN' ? v : undefined;
  const side = (field: string) => {
    const pair = m[field] as { left?: unknown; right?: unknown } | undefined;
    const left = result(pair?.left);
    const right = result(pair?.right);
    return left && right ? { left, right } : undefined;
  };
  const ktw = m.kneeToWall as { leftCm?: number; rightCm?: number } | undefined;
  const deepSquat = result(m.deepSquat);
  const stepDown = side('stepDown');
  const shoulderFlexion = side('shoulderFlexion');
  const hipHinge = result(m.hipHinge);
  if (
    !deepSquat ||
    !stepDown ||
    !shoulderFlexion ||
    !hipHinge ||
    ktw?.leftCm === undefined ||
    ktw.rightCm === undefined
  ) {
    missing.push('pokret');
  }

  // ---- check-in
  const scale = (id: string) => {
    const v = num(id);
    return v !== undefined && v >= 1 && v <= 5 ? v : undefined;
  };
  const checkIn = {
    sleep: scale('checkIn.sleep'),
    energy: scale('checkIn.energy'),
    soreness: scale('checkIn.soreness'),
    stress: scale('checkIn.stress'),
    motivation: scale('checkIn.motivation'),
    pain: typeof a['checkIn.pain'] === 'boolean' ? (a['checkIn.pain'] as boolean) : undefined,
  };
  if (Object.values(checkIn).some((v) => v === undefined)) missing.push('upitnik');

  // ---- relative
  const r = draft.relative ?? {};
  if (
    r.pullUps === undefined ||
    r.pushUps === undefined ||
    r.deadHangSeconds === undefined ||
    r.tuckLSitSeconds === undefined
  ) {
    missing.push('relativna');
  }

  if (missing.length > 0) return { body: null, missing };

  // ---- history
  const years = str('history.yearsTraining');
  const yearsTraining: '0' | '<1' | '1-3' | '3+' =
    years === '0' || years === '<1' || years === '1-3' ? years : '3+';
  const oldWorkingLoads: Record<string, { kg: number; reps: number }> = {};
  for (const ex of ['back_squat', 'romanian_deadlift', 'bench_press']) {
    const kg = num(`load.${ex}.kg`);
    const reps = num(`load.${ex}.reps`);
    if (kg && reps) oldWorkingLoads[ex] = { kg, reps };
  }

  // ---- aerobic (optional as a whole)
  const ae = draft.aerobic ?? {};
  const hrSource = (str('aerobic.hrSource') ?? 'none') as
    | 'wearable'
    | 'chest_strap'
    | 'manual'
    | 'none';
  const modality = (str('aerobic.modality') ?? 'bike') as
    | 'bike'
    | 'incline_walk'
    | 'elliptical'
    | 'rower';
  const aerobic: AssessmentBody['aerobic'] =
    typeof ae.rpe === 'number'
      ? {
          modality,
          rpe: ae.rpe,
          hrSource: hrSource !== 'none' && typeof ae.hrFirstHalf === 'number' ? hrSource : 'none',
          ...(typeof ae.avgWatts === 'number' ? { avgWatts: ae.avgWatts } : {}),
          ...(hrSource !== 'none' &&
          typeof ae.hrFirstHalf === 'number' &&
          typeof ae.hrSecondHalf === 'number' &&
          typeof ae.targetHr === 'number'
            ? { hrFirstHalf: ae.hrFirstHalf, hrSecondHalf: ae.hrSecondHalf, targetHr: ae.targetHr }
            : {}),
        }
      : undefined;

  const body: AssessmentBody = {
    date: todayIn(timezone),
    body: {
      weightKg: draft.body?.weightKg as number,
      waistCm: draft.body?.waistCm as number,
      ...(num('body.restingHr') !== undefined
        ? { restingHr: num('body.restingHr') as number }
        : {}),
      ...(num('body.observedMaxHr') !== undefined
        ? { observedMaxHr: num('body.observedMaxHr') as number }
        : {}),
    },
    movement: {
      deepSquat: deepSquat as Result,
      kneeToWall: { leftCm: ktw?.leftCm as number, rightCm: ktw?.rightCm as number },
      stepDown: stepDown as Movement['stepDown'],
      shoulderFlexion: shoulderFlexion as Movement['shoulderFlexion'],
      hipHinge: hipHinge as Result,
    },
    strength: draft.strength,
    relative: {
      pullUps: r.pullUps as number,
      pushUps: r.pushUps as number,
      deadHangSeconds: r.deadHangSeconds as number,
      tuckLSitSeconds: r.tuckLSitSeconds as number,
    },
    ...(aerobic ? { aerobic } : {}),
    checkIn: checkIn as AssessmentBody['checkIn'],
    history: {
      yearsTraining,
      sessionsPerWeekLast12: Math.min(num('history.sessionsPerWeekLast12') ?? 0, 7),
      breakWeeks: num('history.breakWeeks') ?? 0,
      ...(Object.keys(oldWorkingLoads).length > 0 ? { oldWorkingLoads } : {}),
    },
  };
  return { body, missing: [] };
}
