import { api, unwrap } from './client';
import type { components, paths } from './schema';

/**
 * Every call the app makes, named once. Screens do not touch `api` directly: a path typed at the
 * call site is a path that drifts from the document, and the whole point of generating types is
 * that drift stops compiling.
 *
 * The return types come from the document, so this file is also the proof that the generated
 * schema and the backend agree — if a route changes shape, this stops typechecking.
 */

/** Bodies still come from the document; only the answers are inferred from the call. */
type Json<T> = T extends { content: { 'application/json': infer B } } ? B : never;
type Body<P, M extends keyof P> = P[M] extends { requestBody: infer B } ? Json<B> : never;

// ------------------------------------------------------------------------------------ nalog

export const auth = {
  register: (body: Body<paths['/auth/register'], 'post'>) =>
    unwrap(api.POST('/auth/register', { body })),

  login: (body: Body<paths['/auth/login'], 'post'>) => unwrap(api.POST('/auth/login', { body })),

  me: () => unwrap(api.GET('/auth/me')),

  logout: (body: Body<paths['/auth/logout'], 'post'>) => api.POST('/auth/logout', { body }),

  forgot: (body: Body<paths['/auth/forgot'], 'post'>) => api.POST('/auth/forgot', { body }),

  reset: (body: Body<paths['/auth/reset'], 'post'>) => api.POST('/auth/reset', { body }),

  changePassword: (body: Body<paths['/auth/password'], 'post'>) =>
    unwrap(api.POST('/auth/password', { body })),

  /** Revokes every refresh token of the account; this device signs out too. */
  logoutAll: () => unwrap(api.POST('/auth/logout-all')),

  /** Deletes the account and everything it owns; the password is asked for again. */
  deleteAccount: (password: string) => unwrap(api.DELETE('/auth/me', { body: { password } })),
};

// ---------------------------------------------------------------------------------- atleta

export const athletes = {
  list: () => unwrap(api.GET('/athletes')),

  get: (id: string) => unwrap(api.GET('/athletes/{id}', { params: { path: { id } } })),

  create: (body: Body<paths['/athletes'], 'post'>) => unwrap(api.POST('/athletes', { body })),

  update: (id: string, body: Body<paths['/athletes/{id}'], 'patch'>) =>
    unwrap(api.PATCH('/athletes/{id}', { params: { path: { id } }, body })),

  /** Everything about the athlete as one document — what a physiotherapist gets handed. */
  export: (id: string) => unwrap(api.GET('/athletes/{id}/export', { params: { path: { id } } })),
};

// ---------------------------------------------------------------------------------- procena

export const assessments = {
  /** The whole assessment at once, at the end of day B; the server derives the plan parameters. */
  create: (athleteId: string, body: Body<paths['/athletes/{id}/assessments'], 'post'>) =>
    unwrap(api.POST('/athletes/{id}/assessments', { params: { path: { id: athleteId } }, body })),

  latest: (athleteId: string) =>
    unwrap(api.GET('/athletes/{id}/assessments/latest', { params: { path: { id: athleteId } } })),
};

// ------------------------------------------------------------------------------------ telo

export const body = {
  /** One morning: weight, waist, or both. */
  log: (athleteId: string, payload: Body<paths['/athletes/{athleteId}/body-logs'], 'post'>) =>
    unwrap(
      api.POST('/athletes/{athleteId}/body-logs', {
        params: { path: { athleteId } },
        body: payload,
      }),
    ),

  /** Entries in a range plus the seven-day average and the trends the server computes. */
  history: (athleteId: string, range: { from?: string; to?: string }) =>
    unwrap(
      api.GET('/athletes/{athleteId}/body-logs', { params: { path: { athleteId }, query: range } }),
    ),
};

// ------------------------------------------------------------------------------------ plan

export const programs = {
  /** Published templates, newest version of each: name, weeks, blocks, equipment. */
  list: () => unwrap(api.GET('/programs')),

  /** One template; `full` brings the sessions and scheduling — tens of kilobytes, so only when needed. */
  get: (id: string, full = false) =>
    unwrap(
      api.GET('/programs/{id}', {
        params: { path: { id }, query: full ? { full: 'true' } : {} },
      }),
    ),
};

export const assignments = {
  create: (athleteId: string, body: Body<paths['/athletes/{id}/assignments'], 'post'>) =>
    unwrap(api.POST('/athletes/{id}/assignments', { params: { path: { id: athleteId } }, body })),

  active: (athleteId: string) =>
    unwrap(api.GET('/athletes/{id}/assignments/active', { params: { path: { id: athleteId } } })),

  /** What the latest assessment would change in the active plan; `confirm` applies it. */
  reparameterize: (athleteId: string, confirm: boolean) =>
    unwrap(
      api.POST('/athletes/{id}/assignments/active/reparameterize', {
        params: { path: { id: athleteId } },
        body: { confirm },
      }),
    ),
};

// ------------------------------------------------------------------------------------- dan

export const workouts = {
  /** The one call the app opens on: session, week, pain questions, fatigue, gates, reminders. */
  today: (athleteId: string, date?: string) =>
    unwrap(
      api.GET('/athletes/{id}/workouts/today', {
        params: { path: { id: athleteId }, query: date ? { date } : {} },
      }),
    ),

  start: (workoutId: string, body: Body<paths['/workouts/{id}/start'], 'post'>) =>
    unwrap(api.POST('/workouts/{id}/start', { params: { path: { id: workoutId } }, body })),

  logSet: (
    workoutId: string,
    setId: string,
    body: Body<paths['/workouts/{id}/sets/{setId}'], 'put'>,
  ) =>
    unwrap(
      api.PUT('/workouts/{id}/sets/{setId}', {
        params: { path: { id: workoutId, setId } },
        body,
      }),
    ),

  cardio: (workoutId: string, body: Body<paths['/workouts/{id}/cardio'], 'post'>) =>
    unwrap(api.POST('/workouts/{id}/cardio', { params: { path: { id: workoutId } }, body })),

  finish: (workoutId: string, body: Body<paths['/workouts/{id}/finish'], 'post'>) =>
    unwrap(api.POST('/workouts/{id}/finish', { params: { path: { id: workoutId } }, body })),

  abandon: (workoutId: string) =>
    unwrap(api.POST('/workouts/{id}/abandon', { params: { path: { id: workoutId } } })),

  detail: (workoutId: string) =>
    unwrap(api.GET('/workouts/{id}', { params: { path: { id: workoutId } } })),

  /** The athlete's workouts in a date range — the week overview reads statuses from here. */
  list: (athleteId: string, range: { from: string; to: string }) =>
    unwrap(
      api.GET('/athletes/{id}/workouts', { params: { path: { id: athleteId }, query: range } }),
    ),

  /** Pain carries a client-made id so a retry is the same report, not a second one. */
  pain: (workoutId: string, body: Body<paths['/workouts/{id}/pain'], 'post'>) =>
    unwrap(api.POST('/workouts/{id}/pain', { params: { path: { id: workoutId } }, body })),

  redFlags: (workoutId: string, body: Body<paths['/workouts/{id}/red-flags'], 'post'>) =>
    unwrap(api.POST('/workouts/{id}/red-flags', { params: { path: { id: workoutId } }, body })),

  /** The 24–48 h question or the seven-day review for a joint that hurt. */
  answerPain: (
    athleteId: string,
    joint: string,
    body: Body<paths['/athletes/{athleteId}/pain/{joint}/answer'], 'post'>,
  ) =>
    unwrap(
      api.POST('/athletes/{athleteId}/pain/{joint}/answer', {
        params: { path: { athleteId, joint }, query: {} },
        body,
      }),
    ),

  /** Accept, defer or end a proposed deload week. */
  deload: (athleteId: string, body: Body<paths['/athletes/{athleteId}/deload'], 'post'>) =>
    unwrap(api.POST('/athletes/{athleteId}/deload', { params: { path: { athleteId } }, body })),
};

// --------------------------------------------------------------------------------- pregled

export const progress = {
  get: (athleteId: string, range?: { from?: string; to?: string }) =>
    unwrap(
      api.GET('/athletes/{id}/progress', {
        params: { path: { id: athleteId }, query: range ?? {} },
      }),
    ),
};

/** Shapes screens name directly; everything else flows through the calls above. */
export type Schemas = components['schemas'];
