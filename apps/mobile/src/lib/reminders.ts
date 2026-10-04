import Constants, { ExecutionEnvironment } from 'expo-constants';
import type { Settings } from '../settings';

/** Loaded only where it can work: importing the module inside Expo Go logs an error on its own. */
const notifications = () => import('expo-notifications');

/**
 * Local reminders, scheduled on the device from the switches in Podešavanja (E3). Nothing here
 * talks to the server: a reminder is a promise the phone keeps to itself.
 *
 * - Jutarnja težina: every day at 7:00.
 * - Struk: Sundays at 8:00.
 * - Dan treninga: on each weekday the plan has a session, at 17:00 — an hour before the evening
 *   most people train. The plan does not know the clock time of a session, only its day.
 *
 * The pain question is not a reminder: it is asked on Danas when it is due, and the server owns
 * that timing. It cannot be turned off and nothing here schedules it.
 */
const IDS = {
  weight: 'reminder-weight',
  waist: 'reminder-waist',
  session: 'reminder-session',
} as const;

/**
 * Expo Go cannot schedule notifications since SDK 53; a development build can. The switches
 * still remember the wish, and the screen says where it will come true.
 */
export const remindersSupported =
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

let handlerSet = false;
async function ensureHandler(): Promise<void> {
  if (handlerSet) return;
  handlerSet = true;
  const Notifications = await notifications();
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function askPermission(): Promise<boolean> {
  const Notifications = await notifications();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Cancels what this module scheduled before, by its own identifiers, and leaves anything else alone. */
async function clearOurs(): Promise<void> {
  const Notifications = await notifications();
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => Object.values(IDS).some((id) => n.identifier.startsWith(id)))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/** Expo's weekday: 1 = Sunday … 7 = Saturday. The plan's: MON … SUN. */
const WEEKDAY: Record<string, number> = { SUN: 1, MON: 2, TUE: 3, WED: 4, THU: 5, FRI: 6, SAT: 7 };

export interface ReminderTexts {
  weight: { title: string; body: string };
  waist: { title: string; body: string };
  session: { title: string; body: string };
}

/**
 * Re-schedules everything from the current switches. Called after every change, so the schedule
 * on the device always equals the settings on the screen — never a stale reminder from a switch
 * turned off last week.
 */
export async function syncReminders(
  reminders: Settings['reminders'],
  sessionDays: readonly string[],
  texts: ReminderTexts,
): Promise<void> {
  if (!remindersSupported) return;
  await ensureHandler();
  const Notifications = await notifications();
  await clearOurs();
  const wanted =
    reminders.weight || reminders.waist || (reminders.session && sessionDays.length > 0);
  if (!wanted) return;
  if (!(await askPermission())) return;

  if (reminders.weight) {
    await Notifications.scheduleNotificationAsync({
      identifier: IDS.weight,
      content: texts.weight,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 7, minute: 0 },
    });
  }
  if (reminders.waist) {
    await Notifications.scheduleNotificationAsync({
      identifier: IDS.waist,
      content: texts.waist,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 1,
        hour: 8,
        minute: 0,
      },
    });
  }
  if (reminders.session) {
    for (const day of sessionDays) {
      const weekday = WEEKDAY[day];
      if (!weekday) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `${IDS.session}-${day}`,
        content: texts.session,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour: 17,
          minute: 0,
        },
      });
    }
  }
}
