import type { Draft } from './draft';

/** A complete two-day assessment, as the draft looks the moment before it is sent. */
export const FULL_DRAFT: Draft = {
  answers: {
    'history.yearsTraining': '1-3',
    'history.sessionsPerWeekLast12': 3,
    'history.breakWeeks': 19,
    'load.back_squat.kg': 100,
    'load.back_squat.reps': 5,
    'checkIn.pain': false,
    'checkIn.sleep': 4,
    'checkIn.energy': 4,
    'checkIn.soreness': 2,
    'checkIn.stress': 2,
    'checkIn.motivation': 5,
    'body.restingHr': 58,
    'aerobic.hrSource': 'wearable',
    'aerobic.modality': 'bike',
    'history.dayB': 'thu',
  },
  body: { weightKg: 82.4, waistCm: 86 },
  movement: {
    deepSquat: 'PASS',
    kneeToWall: { leftCm: 9, rightCm: 11 },
    stepDown: { left: 'LIMITED', right: 'PASS' },
    shoulderFlexion: { left: 'PASS', right: 'PASS' },
    hipHinge: 'PASS',
  },
  strength: [
    { exerciseId: 'back_squat', kg: 82.5, reps: 6, rpe: 7.5 },
    { exerciseId: 'romanian_deadlift', kg: 100, reps: 6, rpe: 7 },
    { exerciseId: 'bench_press', kg: 62.5, reps: 6, rpe: 8 },
  ],
  ramps: {
    back_squat: [
      { kg: 60, reps: 6, rpe: 5 },
      { kg: 70, reps: 6, rpe: 6 },
      { kg: 77.5, reps: 6, rpe: 7 },
      { kg: 82.5, reps: 6, rpe: 7.5 },
    ],
  },
  dayADoneAt: '2026-09-20T10:00:00.000Z',
  relative: { pullUps: 6, pushUps: 18, deadHangSeconds: 38, tuckLSitSeconds: 12 },
  aerobic: { avgWatts: 165, targetHr: 135, hrFirstHalf: 131, hrSecondHalf: 138, rpe: 6 },
};
