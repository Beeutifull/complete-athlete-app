/**
 * The calibration ramp (document 05 §3.4): sets of six, the app suggests the next jump from how
 * hard the last set felt, and the ramp stops at RPE 7,5–8. No set is a maximal attempt; the
 * e1RM comes from the RTS table off the last hard set.
 *
 * The table and the qualifying rule are copied from the engine (`packages/engine/src/rts.ts`),
 * so the number the athlete sees on the phone is the number the server derives.
 */
export interface RampSet {
  kg: number;
  reps: number;
  rpe: number;
}

/** Day A loads the legs, day B the upper body; 48–72 h sit between them. */
export const RAMP_DAYS = {
  A: ['back_squat', 'romanian_deadlift'],
  B: ['bench_press'],
} as const;
export type RampExercise = (typeof RAMP_DAYS)[keyof typeof RAMP_DAYS][number];

export const RAMP_REPS = 6;
export const BARBELL_STEP = 2.5;
export const RPE_CHOICES = [6, 7, 7.5, 8, 9] as const;

/** Where a ramp opens: 60 % of the old working weight when known, else a bar-and-a-bit. */
export function startKg(exerciseId: string, oldKg: number | undefined): number {
  if (oldKg && oldKg > 0) return roundTo(oldKg * 0.6, BARBELL_STEP);
  return exerciseId === 'bench_press' ? 30 : 40;
}

/** The suggested jump after a set: big while it is easy, none once it is hard. */
export function suggestedJump(rpe: number): number {
  if (rpe <= 5) return 10;
  if (rpe <= 6) return 7.5;
  if (rpe <= 7) return 5;
  return 0;
}

/** Ramp is done once a set lands at RPE 7,5–8 or overshoots to 9. */
export function rampDone(sets: readonly RampSet[]): boolean {
  const last = sets.at(-1);
  return last !== undefined && last.rpe >= 7.5;
}

export function roundTo(kg: number, step: number): number {
  return Math.round(kg / step) * step;
}

// ---- RTS (Tuchscherer), as in the engine

const WHOLE = [100, 95.5, 92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 70.7, 68.0, 65.3, 62.6];
const HALF = [97.8, 93.9, 90.7, 87.8, 85.0, 82.4, 79.9, 77.4, 75.1, 72.3, 69.4, 66.7, 64.0];
const E1RM_MIN_RPE = 7;
const E1RM_MAX_REPS = 8;

/** Estimated 1RM in whole kg, or null when the set does not qualify (RPE < 7, > 8 reps, off-table). */
export function e1rm(kg: number, reps: number, rpe: number): number | null {
  if (!(kg > 0) || rpe < E1RM_MIN_RPE || reps > E1RM_MAX_REPS) return null;
  const whole = Number.isInteger(rpe);
  const seq = whole ? WHOLE : HALF;
  const pct = seq[reps + (whole ? 10 : 9.5) - rpe - 1];
  return pct === undefined ? null : Math.round(kg / (pct / 100));
}

/** The set the assessment records for an exercise: the best qualifying one, else the last. */
export function recordedSet(sets: readonly RampSet[]): RampSet | undefined {
  let best: RampSet | undefined;
  let bestValue = -1;
  for (const s of sets) {
    const v = e1rm(s.kg, s.reps, s.rpe);
    if (v !== null && v > bestValue) {
      best = s;
      bestValue = v;
    }
  }
  return best ?? sets.at(-1);
}
