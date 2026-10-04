import { describe, expect, it } from 'vitest';
import { e1rm, rampDone, recordedSet, roundTo, startKg, suggestedJump } from './ramp';

describe('e1rm — isti brojevi kao engine (packages/engine/src/rts.ts)', () => {
  it.each([
    [82.5, 6, 7.5, 107],
    [100, 6, 7, 131],
    [62.5, 6, 8, 80],
    [70, 8, 7, 99],
    [90, 3, 9, 101],
  ])('%s kg × %s @ RPE %s → %s', (kg, reps, rpe, expected) => {
    expect(e1rm(kg, reps, rpe)).toBe(expected);
  });

  it('ne računa ispod RPE 7, preko 8 ponavljanja ili bez težine', () => {
    expect(e1rm(60, 6, 5)).toBeNull();
    expect(e1rm(77.5, 6, 6.5)).toBeNull();
    expect(e1rm(80, 9, 8)).toBeNull();
    expect(e1rm(0, 6, 8)).toBeNull();
  });
});

describe('rampa', () => {
  it('predlaže veći skok dok je lako, nijedan kad je teško', () => {
    expect(suggestedJump(5)).toBe(10);
    expect(suggestedJump(6)).toBe(7.5);
    expect(suggestedJump(7)).toBe(5);
    expect(suggestedJump(7.5)).toBe(0);
    expect(suggestedJump(9)).toBe(0);
  });

  it('staje na RPE 7,5 ili više', () => {
    expect(rampDone([{ kg: 70, reps: 6, rpe: 7 }])).toBe(false);
    expect(
      rampDone([
        { kg: 70, reps: 6, rpe: 7 },
        { kg: 75, reps: 6, rpe: 7.5 },
      ]),
    ).toBe(true);
    expect(rampDone([])).toBe(false);
  });

  it('počinje na 60 % stare radne težine, zaokruženo na korak šipke', () => {
    expect(startKg('back_squat', 100)).toBe(60);
    expect(startKg('back_squat', 97)).toBe(57.5);
    expect(startKg('back_squat', undefined)).toBe(40);
    expect(startKg('bench_press', undefined)).toBe(30);
  });

  it('upisuje seriju sa najvećim e1RM, a bez kvalifikovane poslednju', () => {
    const sets = [
      { kg: 60, reps: 6, rpe: 5 },
      { kg: 77.5, reps: 6, rpe: 7 },
      { kg: 82.5, reps: 6, rpe: 7.5 },
    ];
    expect(recordedSet(sets)).toEqual({ kg: 82.5, reps: 6, rpe: 7.5 });
    expect(
      recordedSet([
        { kg: 60, reps: 6, rpe: 5 },
        { kg: 70, reps: 6, rpe: 6 },
      ]),
    ).toEqual({ kg: 70, reps: 6, rpe: 6 });
    expect(recordedSet([])).toBeUndefined();
  });

  it('zaokružuje na korak', () => {
    expect(roundTo(83.7, 2.5)).toBe(82.5);
    expect(roundTo(84, 2.5)).toBe(85);
  });
});
