import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import i18n from '@/src/i18n';
import type { PrayerTimes, SupportedLanguage, UserSettings } from '@/src/types';
import { PrayerService } from './prayer.service';

const PRAYER_CHANNEL_ID = 'prayer-reminders';
const PRAYER_NAMES: Array<keyof Pick<PrayerTimes, 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'>> = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

const isWeb = Platform.OS === 'web';

if (!isWeb) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const parseTime = (timeStr: string) => {
  const cleaned = timeStr.split(' ')[0];
  const [hours, minutes] = cleaned.split(':').map(Number);
  return { hours, minutes };
};

const buildTriggerDate = (date: Date, time: string, minutesBefore: number) => {
  const { hours, minutes } = parseTime(time);
  const trigger = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hours,
    minutes,
    0,
    0
  );
  trigger.setMinutes(trigger.getMinutes() - minutesBefore);
  return trigger;
};

const localizePrayerName = (language: SupportedLanguage, prayerKey: string) =>
  i18n.t(`prayer.${prayerKey}`, { lng: language, defaultValue: prayerKey });

const buildNotificationBody = (language: SupportedLanguage, prayerKey: string, minutesBefore: number) => {
  const prayerName = localizePrayerName(language, prayerKey);

  if (minutesBefore <= 0) {
    return i18n.t('prayer.notifications.bodyNow', {
      lng: language,
      prayer: prayerName,
      defaultValue: `It is time for ${prayerName}.`,
    });
  }

  return i18n.t('prayer.notifications.bodyBefore', {
    lng: language,
    prayer: prayerName,
    minutes: minutesBefore,
    defaultValue: `${prayerName} is in ${minutesBefore} minutes.`,
  });
};

export const ensureNotificationPermissions = async () => {
  if (isWeb) {
    return false;
  }

  const current = await Notifications.getPermissionsAsync();

  if (current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted || requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
};

export const configurePrayerNotificationChannel = async (adhanSoundEnabled: boolean) => {
  if (isWeb || Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(PRAYER_CHANNEL_ID, {
    name: 'Prayer Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    sound: adhanSoundEnabled ? 'default' : undefined,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
};

export const cancelPrayerNotifications = async () => {
  if (isWeb) {
    return;
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const prayerIds = scheduled
    .filter((item) => item.content.data?.type === 'prayer-reminder')
    .map((item) => item.identifier);

  await Promise.all(prayerIds.map((identifier) => Notifications.cancelScheduledNotificationAsync(identifier)));
};

export const syncPrayerNotifications = async (settings: UserSettings) => {
  if (isWeb) {
    return { scheduled: 0, enabled: false, unsupported: true };
  }

  await cancelPrayerNotifications();

  if (!settings.prayerNotificationsEnabled || !settings.location) {
    return { scheduled: 0, enabled: false };
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return { scheduled: 0, enabled: false, permissionDenied: true };
  }

  await configurePrayerNotificationChannel(settings.adhanSoundEnabled !== false);

  const today = new Date();
  let scheduledCount = 0;

  for (let offset = 0; offset < 7; offset++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const prayerTimes = await PrayerService.getPrayerTimesByCoordinates(
      settings.location.latitude,
      settings.location.longitude,
      settings.location.calculationMethod ?? settings.prayerCalculationMethod,
      date
    );

    for (const prayerKey of PRAYER_NAMES) {
      const trigger = buildTriggerDate(date, prayerTimes[prayerKey], settings.notificationMinutesBefore);

      if (trigger <= new Date()) {
        continue;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: i18n.t('prayer.notifications.title', {
            lng: settings.language,
            defaultValue: 'Prayer Reminder',
          }),
          body: buildNotificationBody(settings.language, prayerKey, settings.notificationMinutesBefore),
          sound: settings.adhanSoundEnabled === false ? false : 'default',
          data: {
            type: 'prayer-reminder',
            prayer: prayerKey,
            date: prayerTimes.date,
          },
        },
        trigger: Platform.select({
          android: {
            channelId: PRAYER_CHANNEL_ID,
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: trigger,
          },
          default: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: trigger,
          },
        }) as Notifications.NotificationTriggerInput,
      });

      scheduledCount++;
    }
  }

  return { scheduled: scheduledCount, enabled: true };
};

export const sendTestPrayerNotification = async (settings: UserSettings) => {
  if (isWeb) {
    return { sent: false, unsupported: true };
  }

  const granted = await ensureNotificationPermissions();

  if (!granted) {
    return { sent: false, permissionDenied: true };
  }

  await configurePrayerNotificationChannel(settings.adhanSoundEnabled !== false);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t('prayer.notifications.title', {
        lng: settings.language,
        defaultValue: 'Prayer Reminder',
      }),
      body: i18n.t('prayer.notifications.testBody', {
        lng: settings.language,
        defaultValue: 'This is a test prayer reminder from ImaanRising.',
      }),
      sound: settings.adhanSoundEnabled === false ? false : 'default',
      data: {
        type: 'prayer-reminder-test',
      },
    },
    trigger: Platform.select({
      android: {
        channelId: PRAYER_CHANNEL_ID,
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(Date.now() + 1000),
      },
      default: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(Date.now() + 1000),
      },
    }) as Notifications.NotificationTriggerInput,
  });

  return { sent: true };
};
