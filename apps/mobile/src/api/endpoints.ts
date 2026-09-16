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
};

// ---------------------------------------------------------------------------------- atleta

export const athletes = {
  list: () => unwrap(api.GET('/athletes')),

  get: (id: string) => unwrap(api.GET('/athletes/{id}', { params: { path: { id } } })),

  create: (body: Body<paths['/athletes'], 'post'>) => unwrap(api.POST('/athletes', { body })),

  update: (id: string, body: Body<paths['/athletes/{id}'], 'patch'>) =>
    unwrap(api.PATCH('/athletes/{id}', { params: { path: { id } }, body })),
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

  /** Pain carries a client-made id so a retry is the same report, not a second one. */
  pain: (workoutId: string, body: Body<paths['/workouts/{id}/pain'], 'post'>) =>
    unwrap(api.POST('/workouts/{id}/pain', { params: { path: { id: workoutId } }, body })),

  redFlags: (workoutId: string, body: Body<paths['/workouts/{id}/red-flags'], 'post'>) =>
    unwrap(api.POST('/workouts/{id}/red-flags', { params: { path: { id: workoutId } }, body })),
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
