import { describe, expect, it } from 'vitest';
import { formatSerbianDate, parseSerbianDate } from './serbian-date';

describe('srpski datum', () => {
  it('čita „14. 3. 1991." i varijante bez razmaka ili tačke na kraju', () => {
    expect(parseSerbianDate('14. 3. 1991.')).toBe('1991-03-14');
    expect(parseSerbianDate('14.3.1991')).toBe('1991-03-14');
    expect(parseSerbianDate(' 1. 12. 2000. ')).toBe('2000-12-01');
  });
  it('odbija ono što nije datum', () => {
    expect(parseSerbianDate('31. 2. 1991.')).toBeUndefined();
    expect(parseSerbianDate('1991-03-14')).toBeUndefined();
    expect(parseSerbianDate('')).toBeUndefined();
  });
  it('piše nazad bez vodećih nula', () => {
    expect(formatSerbianDate('1991-03-14')).toBe('14. 3. 1991.');
    expect(formatSerbianDate('2000-12-01')).toBe('1. 12. 2000.');
  });
});
