/**
 * „14. 3. 1991." ↔ 1991-03-14. The athlete writes the date the Serbian way; the API reads ISO.
 * A date that does not exist (31. 2.) is rejected rather than rolled over into March.
 */
export function parseSerbianDate(text: string): string | undefined {
  const m = /^\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\.?\s*$/.exec(text);
  if (!m) return undefined;
  const [, d, mo, y] = m;
  const iso = `${y}-${mo?.padStart(2, '0')}-${d?.padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso ? undefined : iso;
}

export function formatSerbianDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${Number(d)}. ${Number(m)}. ${y}.`;
}
