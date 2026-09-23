import { describe, expect, it } from 'vitest';
import {
  firstDay,
  firstWeekDates,
  monthGrid,
  nextDate,
  strengthConflict,
  weekdayOf,
} from './schedule';

const MAPPING = { A: 'MON', Z: 'TUE', B: 'THU', R: 'FRI', C: 'SAT' } as const;

describe('raspored plana', () => {
  it('zna koji je dan u nedelji', () => {
    expect(weekdayOf('2026-09-21')).toBe('MON');
    expect(weekdayOf('2026-09-27')).toBe('SUN');
  });

  it('prvi dan nedelje je dan prve sesije po redosledu šablona', () => {
    expect(firstDay(['A', 'Z', 'W', 'B', 'R', 'C'], MAPPING)).toBe('MON');
    expect(firstDay(['A', 'Z', 'B'], { Z: 'TUE', B: 'THU' })).toBe('TUE');
  });

  it('nalazi sledeći ponedeljak, uključujući današnji', () => {
    expect(nextDate('2026-09-22', 'MON')).toBe('2026-09-28');
    expect(nextDate('2026-09-21', 'MON')).toBe('2026-09-21');
    expect(nextDate('2026-09-22', 'SAT')).toBe('2026-09-26');
  });

  it('datumi prve nedelje idu od starta po mapi dana', () => {
    expect(firstWeekDates('2026-09-21', MAPPING)).toEqual({
      A: '2026-09-21',
      Z: '2026-09-22',
      B: '2026-09-24',
      R: '2026-09-25',
      C: '2026-09-26',
    });
  });

  it('prijavljuje dve sesije snage bliže od 48 h, a snagu pa veštinu ne', () => {
    expect(strengthConflict(['A', 'B'], MAPPING, 48)).toBeNull();
    expect(strengthConflict(['A', 'B'], { ...MAPPING, B: 'TUE' }, 48)).toEqual({
      a: 'A',
      b: 'B',
      hours: 24,
    });
    // preko vikenda: B subota, A ponedeljak → 48 h, dozvoljeno
    expect(strengthConflict(['A', 'B'], { A: 'MON', B: 'SAT' }, 48)).toBeNull();
    expect(strengthConflict(['A', 'B'], { A: 'MON', B: 'SUN' }, 48)).toEqual({
      a: 'B',
      b: 'A',
      hours: 24,
    });
  });

  it('crta septembar 2026 od ponedeljka, sa praznim poljima', () => {
    const grid = monthGrid(2026, 8);
    expect(grid[0]).toEqual([
      null,
      '2026-09-01',
      '2026-09-02',
      '2026-09-03',
      '2026-09-04',
      '2026-09-05',
      '2026-09-06',
    ]);
    expect(grid.at(-1)?.[1]).toBe('2026-09-29');
    expect(grid.flat().filter(Boolean)).toHaveLength(30);
  });
});
