import type { IconName } from '@complete-athlete/ui';

/**
 * Step 1 of the assessment: the seventeen questions, as data. One question per screen, the kit's
 * way — a title, a row of tiles or one field, and a line saying why the plan asks.
 *
 * The ids are the names the API's `Assessment` schema uses (history, checkIn, body, aerobic), so
 * the last step assembles the request by reading answers, not by translating them.
 */
export type Question =
  | {
      id: string;
      kind: 'choice';
      options: readonly { value: string | number | boolean; icon: IconName }[];
    }
  | { id: string; kind: 'number'; unit?: string; min: number; max: number; optional?: boolean }
  | { id: string; kind: 'load'; exerciseId: string; optional: true };

/** 1–5, drawn as five tiles with the same icon so only the number differs. */
const scale = (id: string): Question => ({
  id,
  kind: 'choice',
  options: [1, 2, 3, 4, 5].map((n) => ({ value: n, icon: 'pending' as const })),
});

export const QUESTIONS: readonly Question[] = [
  {
    id: 'history.yearsTraining',
    kind: 'choice',
    options: [
      { value: '0', icon: 'none' },
      { value: '<1', icon: 'clock' },
      { value: '1-3', icon: 'barbell' },
      { value: '3-5', icon: 'strength' },
      { value: '5+', icon: 'progress' },
    ],
  },
  {
    id: 'history.sessionsPerWeekLast12',
    kind: 'choice',
    options: [0, 1, 2, 3, 4, 5, 6].map((n) => ({ value: n, icon: 'calendar' as const })),
  },
  {
    id: 'history.breakWeeks',
    kind: 'choice',
    options: [
      { value: 0, icon: 'done' },
      { value: 2, icon: 'clock' },
      { value: 8, icon: 'calendar' },
      { value: 19, icon: 'repeat' },
      { value: 30, icon: 'warning' },
    ],
  },
  { id: 'load.back_squat', kind: 'load', exerciseId: 'back_squat', optional: true },
  { id: 'load.romanian_deadlift', kind: 'load', exerciseId: 'romanian_deadlift', optional: true },
  { id: 'load.bench_press', kind: 'load', exerciseId: 'bench_press', optional: true },
  {
    id: 'checkIn.pain',
    kind: 'choice',
    options: [
      { value: false, icon: 'done' },
      { value: true, icon: 'pain' },
    ],
  },
  scale('checkIn.sleep'),
  scale('checkIn.energy'),
  scale('checkIn.soreness'),
  scale('checkIn.stress'),
  scale('checkIn.motivation'),
  { id: 'body.restingHr', kind: 'number', unit: 'otk/min', min: 30, max: 120, optional: true },
  { id: 'body.observedMaxHr', kind: 'number', unit: 'otk/min', min: 100, max: 230, optional: true },
  {
    id: 'aerobic.hrSource',
    kind: 'choice',
    options: [
      { value: 'wearable', icon: 'clock' },
      { value: 'chest_strap', icon: 'soreness' },
      { value: 'manual', icon: 'timer' },
      { value: 'none', icon: 'none' },
    ],
  },
  {
    id: 'aerobic.modality',
    kind: 'choice',
    options: [
      { value: 'bike', icon: 'bike' },
      { value: 'rower', icon: 'rower' },
      { value: 'incline_walk', icon: 'treadmill' },
      { value: 'elliptical', icon: 'cardio' },
    ],
  },
  {
    id: 'history.dayB',
    kind: 'choice',
    options: [
      { value: 'thu', icon: 'calendar' },
      { value: 'fri', icon: 'calendar' },
      { value: 'sat', icon: 'calendar' },
    ],
  },
];

export const QUESTION_COUNT = QUESTIONS.length;
