import { addDays, type IsoDate } from '../lib/dates';

/**
 * The week a plan runs on. A template says which session sits on which weekday
 * (`dayMapping`: A → MON, Z → TUE …); the athlete may move them, and picks the date the plan
 * starts. The API refuses a start date that is not the weekday of the first session, so the
 * calendar only offers those.
 */
export type Weekday = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
export const WEEKDAYS: readonly Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
export type DayMapping = Record<string, Weekday>;

/** 0 for Monday … 6 for Sunday, the way a European calendar reads. */
export function weekdayIndex(date: IsoDate): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export function weekdayOf(date: IsoDate): Weekday {
  return WEEKDAYS[weekdayIndex(date)] ?? 'MON';
}

/** The weekday the plan week opens on: the earliest-in-order session that has a day. */
export function firstDay(order: readonly string[], mapping: DayMapping): Weekday {
  for (const id of order) {
    const day = mapping[id];
    if (day) return day;
  }
  return 'MON';
}

/** The first date on or after `from` that falls on `day`. */
export function nextDate(from: IsoDate, day: Weekday): IsoDate {
  const want = WEEKDAYS.indexOf(day);
  const have = weekdayIndex(from);
  return addDays(from, (want - have + 7) % 7);
}

/** Date of each session in the first plan week, given the start date. */
export function firstWeekDates(start: IsoDate, mapping: DayMapping): Record<string, IsoDate> {
  const base = weekdayIndex(start);
  const out: Record<string, IsoDate> = {};
  for (const [id, day] of Object.entries(mapping)) {
    out[id] = addDays(start, (WEEKDAYS.indexOf(day) - base + 7) % 7);
  }
  return out;
}

/**
 * Two strength sessions closer than the template's minimum (48 h): the pair that breaks it, or
 * null. Only strength counts — skill after strength is allowed, and the template says so.
 */
export function strengthConflict(
  strengthIds: readonly string[],
  mapping: DayMapping,
  minHours: number,
): { a: string; b: string; hours: number } | null {
  const placed = strengthIds
    .filter((id) => mapping[id])
    .map((id) => ({ id, day: WEEKDAYS.indexOf(mapping[id] as Weekday) }))
    .sort((x, y) => x.day - y.day);
  for (let i = 0; i < placed.length; i++) {
    const cur = placed[i];
    const next = placed[(i + 1) % placed.length];
    if (!cur || !next || placed.length < 2) break;
    const gapDays = i + 1 < placed.length ? next.day - cur.day : next.day + 7 - cur.day;
    const hours = gapDays * 24;
    if (hours < minHours) return { a: cur.id, b: next.id, hours };
  }
  return null;
}

/** Every day of a month as a 6×7 grid of ISO dates (or null for padding), Monday first. */
export function monthGrid(year: number, month0: number): (IsoDate | null)[][] {
  const first = new Date(Date.UTC(year, month0, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const cells: (IsoDate | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) {
    cells.push(new Date(Date.UTC(year, month0, d)).toISOString().slice(0, 10));
  }
  while (cells.length % 7) cells.push(null);
  const rows: (IsoDate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}
