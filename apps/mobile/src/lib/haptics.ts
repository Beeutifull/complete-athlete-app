import * as Haptics from 'expo-haptics';

/**
 * The few moments the phone taps back. Each has one meaning and one place:
 * a set logged, a rest that ended, the safety button. Nothing else vibrates — a phone that
 * buzzes on every tap stops saying anything.
 */
export const haptic = {
  /** A set went in. */
  logged: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined),
  /** The rest is over: felt from the pocket, before the screen is looked at. */
  restDone: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined),
  /** The pain button and the FAB: a light tap, so the finger knows it landed. */
  tap: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined),
};
