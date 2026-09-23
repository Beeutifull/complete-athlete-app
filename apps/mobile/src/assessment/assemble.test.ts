import { describe, expect, it } from 'vitest';
import { assemble } from './assemble';
import type { Draft } from './draft';
import { FULL_DRAFT } from './fixtures';

describe('assemble — nacrt u zahtev', () => {
  it('ceo nacrt daje telo zahteva bez rupa', () => {
    const out = assemble(FULL_DRAFT, 'Europe/Belgrade');
    expect(out.missing).toEqual([]);
    const body = out.body;
    if (!body) throw new Error('expected a body');
    expect(body.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.body).toEqual({ weightKg: 82.4, waistCm: 86, restingHr: 58 });
    expect(body.movement.kneeToWall).toEqual({ leftCm: 9, rightCm: 11 });
    expect(body.movement.stepDown).toEqual({ left: 'LIMITED', right: 'PASS' });
    expect(body.strength).toHaveLength(3);
    expect(body.relative).toEqual({
      pullUps: 6,
      pushUps: 18,
      deadHangSeconds: 38,
      tuckLSitSeconds: 12,
    });
    expect(body.aerobic).toEqual({
      modality: 'bike',
      rpe: 6,
      hrSource: 'wearable',
      avgWatts: 165,
      hrFirstHalf: 131,
      hrSecondHalf: 138,
      targetHr: 135,
    });
    expect(body.checkIn).toEqual({
      sleep: 4,
      energy: 4,
      soreness: 2,
      stress: 2,
      motivation: 5,
      pain: false,
    });
    expect(body.history).toEqual({
      yearsTraining: '1-3',
      sessionsPerWeekLast12: 3,
      breakWeeks: 19,
      oldWorkingLoads: { back_squat: { kg: 100, reps: 5 } },
    });
  });

  it('„3–5" i „> 5" godina postaju „3+" koje API poznaje', () => {
    for (const years of ['3-5', '5+']) {
      const out = assemble(
        { ...FULL_DRAFT, answers: { ...FULL_DRAFT.answers, 'history.yearsTraining': years } },
        'Europe/Belgrade',
      );
      expect(out.body?.history?.yearsTraining).toBe('3+');
    }
  });

  it('bez pulsa aerobni test ide sa hrSource none i bez polja pulsa', () => {
    const out = assemble(
      {
        ...FULL_DRAFT,
        answers: { ...FULL_DRAFT.answers, 'aerobic.hrSource': 'none' },
        aerobic: { avgWatts: 150, rpe: 6 },
      },
      'Europe/Belgrade',
    );
    expect(out.body?.aerobic).toEqual({
      modality: 'bike',
      rpe: 6,
      hrSource: 'none',
      avgWatts: 150,
    });
  });

  it('imenuje korake koji nedostaju umesto da pogađa', () => {
    const { body: _b, movement: _m, ...rest } = FULL_DRAFT;
    const draft: Draft = { ...rest, relative: {} };
    const out = assemble(draft, 'Europe/Belgrade');
    expect(out.body).toBeNull();
    expect(out.missing).toEqual(['telo', 'pokret', 'relativna']);
  });

  it('pokret sa jednom stranom bez rezultata je nepotpun', () => {
    const out = assemble(
      { ...FULL_DRAFT, movement: { ...FULL_DRAFT.movement, stepDown: { left: 'PASS' } } },
      'Europe/Belgrade',
    );
    expect(out.missing).toEqual(['pokret']);
  });
});
