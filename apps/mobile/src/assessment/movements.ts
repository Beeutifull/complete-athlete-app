import type { IconName } from '@complete-athlete/ui';

/**
 * Step 3 — the seven movement tests, one per screen, in the order document 05 §3.3 runs them.
 * `field` is the key in the API's `MovementScreen`; `side` says which half of a left/right pair.
 * Knee-to-wall is the one test measured in centimetres rather than judged.
 */
export type Movement =
  | { id: string; kind: 'result'; field: string; side?: 'left' | 'right'; icon: IconName }
  | { id: string; kind: 'cm'; field: 'kneeToWall'; icon: IconName };

export const MOVEMENTS: readonly Movement[] = [
  { id: 'deep_squat', kind: 'result', field: 'deepSquat', icon: 'strength' },
  { id: 'knee_to_wall', kind: 'cm', field: 'kneeToWall', icon: 'knee' },
  { id: 'step_down_left', kind: 'result', field: 'stepDown', side: 'left', icon: 'knee_left' },
  { id: 'step_down_right', kind: 'result', field: 'stepDown', side: 'right', icon: 'knee_right' },
  { id: 'shoulder_left', kind: 'result', field: 'shoulderFlexion', side: 'left', icon: 'shoulder' },
  {
    id: 'shoulder_right',
    kind: 'result',
    field: 'shoulderFlexion',
    side: 'right',
    icon: 'shoulder',
  },
  { id: 'hip_hinge', kind: 'result', field: 'hipHinge', icon: 'hip' },
];

export const MOVEMENT_COUNT = MOVEMENTS.length;

/** The nine steps of the assessment; the chip in the nav counts them. */
export const STEP_COUNT = 9;
