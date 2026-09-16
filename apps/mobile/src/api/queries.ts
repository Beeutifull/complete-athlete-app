/**
 * Query keys in one place. A key that is typed out at the call site is a key that will not match
 * the one used to invalidate it, and the bug looks like „the screen did not refresh".
 *
 * The shape is hierarchical on purpose: invalidating `athlete(id)` invalidates everything under it,
 * which is what finishing a session should do — the day, the week and the history all moved.
 */
export const keys = {
  me: ['me'] as const,

  athlete: (athleteId: string) => ['athlete', athleteId] as const,
  today: (athleteId: string, date?: string) =>
    ['athlete', athleteId, 'today', date ?? 'now'] as const,
  progress: (athleteId: string, range?: { from?: string; to?: string }) =>
    ['athlete', athleteId, 'progress', range?.from ?? '', range?.to ?? ''] as const,
  sessions: (athleteId: string) => ['athlete', athleteId, 'sessions'] as const,
  bodyLogs: (athleteId: string) => ['athlete', athleteId, 'body'] as const,
  assignment: (athleteId: string) => ['athlete', athleteId, 'assignment'] as const,
  exerciseHistory: (athleteId: string, exerciseId: string) =>
    ['athlete', athleteId, 'exercise', exerciseId] as const,

  workout: (workoutId: string) => ['workout', workoutId] as const,

  programs: ['programs'] as const,
  program: (id: string) => ['programs', id] as const,
  exercises: ['exercises'] as const,
} as const;

/**
 * How fresh each thing has to be. The day is what the athlete opens the app for, so it refetches
 * on focus; the exercise library changes when a seed is deployed, so it does not.
 */
export const staleness = {
  today: 30_000,
  progress: 5 * 60_000,
  history: 5 * 60_000,
  /** Content: only a deploy moves it. */
  content: 24 * 60 * 60_000,
} as const;
