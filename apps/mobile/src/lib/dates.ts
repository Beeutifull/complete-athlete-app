/**
 * „Danas" is not what the phone thinks. The athlete's profile carries an IANA zone and the server
 * decides the day by it; if the two disagree, someone who travels gets yesterday's session or the
 * same one twice.
 *
 * So every date boundary in the app goes through here, and nothing calls `new Date()` and slices a
 * string off it. API dates are bare dates (`2026-09-16`), never timestamps.
 */
export type IsoDate = string;

/** Today in the athlete's zone, as the API writes dates. */
export function todayIn(timezone: string, now: Date = new Date()): IsoDate {
  // `en-CA` formats as YYYY-MM-DD, which is what the API expects.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Days between two bare dates. Positive when `to` is later. */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** The phone's own zone, offered when it differs from the profile — never applied silently. */
export function deviceTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

const WEEKDAYS_SR = ['ned', 'pon', 'uto', 'sre', 'čet', 'pet', 'sub'] as const;
const WEEKDAYS_EN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/** Three letters for the day strip, in the app's language. */
export function weekdayShort(date: IsoDate, language: 'sr' | 'en'): string {
  const index = new Date(`${date}T00:00:00Z`).getUTCDay();
  return (language === 'sr' ? WEEKDAYS_SR : WEEKDAYS_EN)[index] ?? '';
}

/** Day of month, for the day strip. */
export function dayOfMonth(date: IsoDate): number {
  return Number(date.slice(8, 10));
}
