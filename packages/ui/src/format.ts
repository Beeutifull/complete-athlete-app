/**
 * Numbers as the athlete reads them. Serbian writes the decimal with a comma, and a weight that
 * lands on a whole number drops the decimal entirely: 82,5 kg but 80 kg, never 80,0 kg.
 */
export function formatKg(kg: number): string {
  const rounded = Math.round(kg * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(rounded * 10 === Math.round(rounded * 10) ? 1 : 2).replace('.', ',');
}

/** RPE runs in halves: 7 stays 7, 7.5 becomes 7,5. */
export function formatRpe(rpe: number): string {
  return Number.isInteger(rpe) ? String(rpe) : rpe.toFixed(1).replace('.', ',');
}

/** „150 s" under a minute, „2:30" above — a rest timer is read, not calculated. */
export function formatRest(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m}:00` : `${m}:${String(s).padStart(2, '0')}`;
}

/** How load moves for this exercise; mirrors the engine's `Step` (document 06 §2). */
export type StepMode = 'kg' | 'pin' | 'pair' | 'none';

export const BARBELL_INCREMENT_KG = 2.5;
export const DEFAULT_PIN_KG = 5;
export const DEFAULT_PAIR_KG = 2;

/**
 * The smallest change the equipment allows. The app must not offer a weight the gym cannot make:
 * a barbell moves in 2,5 kg, a machine in pins, dumbbells come in pairs, and bodyweight does not
 * move at all.
 */
export function incrementFor(mode: StepMode, kg?: number): number | null {
  switch (mode) {
    case 'kg':
      return kg ?? BARBELL_INCREMENT_KG;
    case 'pin':
      return DEFAULT_PIN_KG;
    case 'pair':
      return DEFAULT_PAIR_KG;
    default:
      return null;
  }
}
