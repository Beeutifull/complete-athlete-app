import { api, unwrap } from '../api/client';

export interface ExerciseName {
  sr: string;
  en: string;
}

/**
 * The exercise library, reduced to what screens need: a name in both languages, by id.
 *
 * It is fetched once and kept for a day — the library only changes when a seed is deployed, and
 * every screen that lists a session needs it, so re-fetching it per screen would mean the same
 * 131 rows arriving over and over on a gym's wifi.
 */
export async function exerciseNames(): Promise<Record<string, ExerciseName>> {
  const list = await unwrap(api.GET('/exercises'));
  const out: Record<string, ExerciseName> = {};
  for (const e of list) out[e.id] = { sr: e.nameSr, en: e.name };
  return out;
}
