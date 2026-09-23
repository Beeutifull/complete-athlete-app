import type { ImageSourcePropType } from 'react-native';

/**
 * Temporary photographs, so the screens can be built and judged before the real ones exist.
 *
 * Two things here are **not** temporary and should survive the swap.
 *
 * The first is that exercises resolve to an `imageKey`, not to a file of their own. One photograph
 * serves a whole family — the three lateral raises, the five carries, the three leg curls — because
 * you never see two of them at once, and 108 photographs is a production cost with no return. When
 * the real images land, only `SOURCES` changes.
 *
 * The second is that a missing image is a normal case, not an error. `exerciseImage` returns
 * `undefined` and every screen that uses it has a layout for that, which is what lets the app ship
 * before the photography is finished and lets a family be added without one.
 */

/** Where a photograph comes from today. Replaced wholesale by the Cloudflare bucket later. */
const SOURCES: Record<string, string> = {
  squat: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=1200&q=75',
  press: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=75',
  pull: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=1200&q=75',
  hinge: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=75',
  carry: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=1200&q=75',
  core: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&q=75',
  bike: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=75',
  mobility: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=1200&q=75',
  accessory: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=1200&q=75',
};

/**
 * Which family an exercise belongs to. Ordered longest-prefix first where families overlap, so
 * `front_rack_carry` lands on the carry and not on the squat its name also suggests.
 */
const FAMILIES: readonly [RegExp, keyof typeof SOURCES][] = [
  [/carry|hold$/, 'carry'],
  [/squat|lunge|step_down|leg_press|split/, 'squat'],
  [/deadlift|rdl|hinge|hip_thrust|glute|swing|nordic|leg_curl/, 'hinge'],
  [/bench|press|dip|push_up|triceps|overhead/, 'press'],
  [/row|pull_up|pull|chin|lat|curl|face_pull|delt|raise/, 'pull'],
  [/plank|dead_bug|bird_dog|pallof|knee_raise|core|ab_/, 'core'],
  [/bike|row(er)?$|elliptical|walk|run|jog/, 'bike'],
  [/stretch|car$|mobil|thoracic|pigeon|90_90|wall|slide|circle|cat_cow|rock/, 'mobility'],
];

export function imageKeyFor(exerciseId: string): string | undefined {
  for (const [pattern, key] of FAMILIES) {
    if (pattern.test(exerciseId)) return key;
  }
  return undefined;
}

/** The photograph for an exercise, or `undefined` when its family has none yet. */
export function exerciseImage(exerciseId: string): ImageSourcePropType | undefined {
  const key = imageKeyFor(exerciseId);
  const uri = key ? SOURCES[key] : undefined;
  return uri ? { uri } : undefined;
}

/**
 * The photograph for a whole session, picked from its first headline exercise rather than from the
 * session's letter — so „Snaga A" shows a squat because it opens with one, and keeps matching if
 * the programme ever reorders it.
 */
export function sessionImage(exerciseIds: readonly string[]): ImageSourcePropType | undefined {
  for (const id of exerciseIds) {
    const found = exerciseImage(id);
    if (found) return found;
  }
  return undefined;
}

/**
 * The eight photographs that belong to a screen rather than to an exercise.
 *
 * These are `require`d rather than fetched: they are part of the app's first impression — the sign-in
 * background is behind the form before the network has been asked for anything — and a hero that
 * arrives a second late is worse than no hero. Eight files is ~1.6 MB in the bundle, which is the
 * price of that.
 *
 * Exercise photographs stay remote for the opposite reason: there will be dozens, most never seen in
 * a given session, and they can afford to load.
 */
const SCREENS = {
  welcome: require('./ui/ui-welcome.jpg'),
  signin: require('./ui/ui-signin.jpg'),
  assessment: require('./ui/ui-assessment.jpg'),
  planReady: require('./ui/ui-plan-ready.jpg'),
  restDay: require('./ui/ui-rest-day.jpg'),
  planDone: require('./ui/ui-plan-done.jpg'),
  gates: require('./ui/ui-gates.jpg'),
  emptyHistory: require('./ui/ui-empty-history.jpg'),
} as const;

export type ScreenImage = keyof typeof SCREENS;

/**
 * The photograph for a screen.
 *
 * Every one of these is already graded for the scrim: dark where the title sits, subject between
 * 12 % and 65 % of the height. `ImageHero` can be given its default `scrim` and will be readable.
 */
export function screenImage(name: ScreenImage): ImageSourcePropType {
  return SCREENS[name];
}
