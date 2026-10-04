import type { ImageSourcePropType } from 'react-native';

import { FAMILY_OF } from './families';
import { EXERCISE_PHOTOS, FAMILY_PHOTOS } from './generated';

/**
 * Photographs of exercises, by the rules of the image brief.
 *
 * A carrying exercise (37 of them) has a photograph under its own id: `ex/ex-<id>.jpg`. Every
 * other exercise in the plan belongs to one of 18 families and shows the family photograph:
 * `fam/fam-<family>.jpg`. Both lists are generated from the folders by `scripts/gen-images.mjs`,
 * so adding a photograph is: drop the file in, run the script, commit.
 *
 * A missing image is a normal case, not an error. `exerciseImage` returns `undefined` and every
 * screen that uses it has a layout for that — the app shipped its screens before a single
 * photograph existed, and a new family can be added without one.
 */
export function exerciseImage(exerciseId: string): ImageSourcePropType | undefined {
  const own = EXERCISE_PHOTOS[exerciseId];
  if (own) return own;
  const family = FAMILY_OF[exerciseId];
  return family ? FAMILY_PHOTOS[family] : undefined;
}

/** The first exercise in the list that has a photograph decides the session's hero. */
export function sessionImage(exerciseIds: readonly string[]): ImageSourcePropType | undefined {
  for (const id of exerciseIds) {
    const found = exerciseImage(id);
    if (found) return found;
  }
  return undefined;
}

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
