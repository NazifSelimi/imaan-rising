import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import i18n from '@/src/i18n';
import { zonedNow, type PrayerKey } from '@/src/lib/core';
import { hasBegun, planReminders, type Reminder } from '@/src/lib/reminders';
import { timesFor } from '@/src/lib/prayer-times';
import { prayerMoment } from '@/src/lib/core';
import { isPrayerPaused, usePrayerStore } from '@/src/stores/prayer.store';
import { isQuranPaused, todayReading, useQuranStore } from '@/src/stores/quran.store';
import { useUserStore } from '@/src/stores/user.store';

const supported = Platform.OS !== 'web';
const CATEGORY = 'prayer';
const PRAYED = 'prayed';
// Android fixes a channel's sound when it is created, so sound and silence are two channels.
const channelFor = (sound: boolean) => (sound ? 'reminders-sound' : 'reminders-silent');

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

const allowed = async (): Promise<boolean> => {
  const current = await Notifications.getPermissionsAsync();
  const ok = (p: Notifications.NotificationPermissionsStatus) =>
    p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
  if (ok(current)) return true;
  return current.canAskAgain ? ok(await Notifications.requestPermissionsAsync()) : false;
};

/** Sets up the "I prayed" button and the two channels; returns the channel to use, if there is one. */
const prepare = async (): Promise<string | undefined> => {
  const { language: lng, reminderSound } = useUserStore.getState().settings;
  await Notifications.setNotificationCategoryAsync(CATEGORY, [
    { identifier: PRAYED, buttonTitle: i18n.t('prayer.notifications.prayedAction', { lng }), options: { opensAppToForeground: true } },
  ]);
  if (Platform.OS !== 'android') return undefined;
  try {
    for (const sound of [true, false]) {
      await Notifications.setNotificationChannelAsync(channelFor(sound), {
        name: i18n.t(sound ? 'prayer.notifications.channel' : 'prayer.notifications.channelSilent', { lng }),
        importance: sound ? Notifications.AndroidImportance.HIGH : Notifications.AndroidImportance.DEFAULT,
        // Left out, it is the phone's own sound; null is silence.
        ...(sound ? {} : { sound: null }),
      });
    }
    return channelFor(reminderSound);
  } catch (error) {
    // Expo Go 58 cannot make channels. A reminder on Android's fallback channel is far better than none.
    console.warn('[Reminders] no channel', error);
    return undefined;
  }
};

/** Since Android 14 a new app may only be on time to the minute once its user allows exact alarms. */
export const remindersAreExact = async () =>
  Platform.OS !== 'android' || (await Notifications.getExactAlarmPermissionsAsync()).granted;
export const askForExactReminders = async () => {
  const { granted } = await Notifications.requestExactAlarmPermissionsAsync();
  // Those already planned were planned as approximate ones.
  if (granted) syncReminders();
  return granted;
};

const content = (reminder: Reminder): Notifications.NotificationContentInput => {
  const { language: lng, notificationMinutesBefore: minutes, reminderSound } = useUserStore.getState().settings;
  const prayer = i18n.t(`prayer.${reminder.prayer}`, { lng });
  const isPrayer = reminder.kind === 'prayer';
  return {
    title: isPrayer ? prayer : i18n.t('prayer.notifications.quranTitle', { lng }),
    body: !isPrayer
      ? i18n.t('prayer.notifications.quranBody', { lng })
      : minutes > 0
        ? i18n.t('prayer.notifications.bodyBefore', { lng, prayer, minutes })
        : i18n.t('prayer.notifications.bodyNow', { lng, prayer }),
    sound: reminderSound ? 'default' : false,
    categoryIdentifier: isPrayer ? CATEGORY : undefined,
    data: { kind: reminder.kind, prayer: reminder.prayer, dateKey: reminder.dateKey },
  };
};

const sync = async () => {
  const { settings } = useUserStore.getState();
  if (!settings.hasCompletedOnboarding) return;
  const prayer = usePrayerStore.getState();
  const quran = useQuranStore.getState();
  const now = new Date();
  const place = settings.location;
  const plan = planReminders({
    now,
    place,
    method: settings.prayerCalculationMethod,
    offsets: settings.prayerOffsets,
    prayersEnabled: settings.prayerNotificationsEnabled,
    minutesBefore: settings.notificationMinutesBefore,
    log: prayer.log,
    prayerPaused: isPrayerPaused(prayer),
    quranAfter: settings.quranReminderAfter,
    quranDoneToday: todayReading(quran, zonedNow(now, place?.timezone).dateKey).done,
    quranPaused: isQuranPaused(quran),
  });

  const wanted = new Set(plan.map((item) => item.id));
  for (const { identifier } of await Notifications.getAllScheduledNotificationsAsync()) {
    if (!wanted.has(identifier)) await Notifications.cancelScheduledNotificationAsync(identifier);
  }
  if (plan.length === 0 || !(await allowed())) return;
  const channelId = await prepare();
  for (const reminder of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.id,
      content: content(reminder),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminder.at,
        channelId,
      },
    });
  }
};

let queue: Promise<void> = Promise.resolve();
let waiting: ReturnType<typeof setTimeout> | undefined;
/** Rebuilds the plan on the phone; no network. Quick changes in a row become one run. */
export const syncReminders = () => {
  if (!supported) return;
  clearTimeout(waiting);
  waiting = setTimeout(() => {
    queue = queue.then(sync).catch((error) => console.warn('[Reminders]', error));
  }, 600);
};

/** Marks the prayer when "I prayed" is tapped, also when that tap opened the app. */
export const listenForPrayed = (): (() => void) => {
  if (!supported) return () => {};
  const handle = (response: Notifications.NotificationResponse | null) => {
    if (response?.actionIdentifier !== PRAYED) return;
    const { prayer, dateKey } = response.notification.request.content.data as { prayer?: PrayerKey; dateKey?: string };
    const { location, prayerCalculationMethod: method, prayerOffsets } = useUserStore.getState().settings;
    if (prayer && dateKey && location && hasBegun(new Date(), location, method, dateKey, prayer, prayerOffsets)) {
      const clock = zonedNow(new Date(), location.timezone);
      const { prayerDay } = prayerMoment(clock, timesFor(location, method, clock.dateKey, prayerOffsets));
      usePrayerStore.getState().markPrayed(dateKey, prayer, prayerDay);
    }
    void Notifications.dismissNotificationAsync(response.notification.request.identifier);
    Notifications.clearLastNotificationResponse();
  };
  handle(Notifications.getLastNotificationResponse());
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
};

export const sendTestReminder = async (): Promise<'sent' | 'denied' | 'web'> => {
  if (!supported) return 'web';
  if (!(await allowed())) return 'denied';
  const channelId = await prepare();
  const { language: lng, reminderSound } = useUserStore.getState().settings;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t('prayer.notifications.title', { lng }),
      body: i18n.t('prayer.notifications.testBody', { lng }),
      sound: reminderSound ? 'default' : false,
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2, channelId },
  });
  return 'sent';
};
