/** Decides which reminders should exist. Scheduling them is notification.service's job. */
import { addDays, PRAYER_KEYS, prayerMoment, toMinutes, zonedInstant, zonedNow, type PrayerKey, type PrayerLog } from './core';
import { timesFor, type Offsets, type PrayerPlace } from './prayer-times';

export interface Reminder {
  id: string;
  kind: 'prayer' | 'quran';
  prayer: PrayerKey;
  /** The day the prayer belongs to. */
  dateKey: string;
  at: Date;
}

export interface ReminderInput {
  now: Date;
  place: PrayerPlace | null;
  method: number;
  offsets?: Offsets;
  prayersEnabled: boolean;
  minutesBefore: number;
  log: PrayerLog;
  prayerPaused: boolean;
  /** Quran reminder: 20 minutes after this prayer, or null for none. */
  quranAfter: PrayerKey | null;
  quranDoneToday: boolean;
  quranPaused: boolean;
}

/** iOS keeps at most 64 pending notifications: 10 days of prayers and 7 Quran reminders stay under it. */
export const planReminders = (input: ReminderInput): Reminder[] => {
  const { now, place } = input;
  if (!place) return [];
  const clock = zonedNow(now, place.timezone);
  const reminders: Reminder[] = [];

  for (let offset = -1; offset < 10; offset++) {
    const dateKey = addDays(clock.dateKey, offset);
    const times = timesFor(place, input.method, dateKey, input.offsets);
    const instant = (prayer: PrayerKey, shift: number) => {
      const minutes = toMinutes(times[prayer]) ?? 0;
      const pastMidnight = prayer === 'isha' && minutes < (toMinutes(times.maghrib) ?? 0) ? 1440 : 0;
      return zonedInstant(dateKey, minutes + pastMidnight + shift, place.timezone);
    };

    if (input.prayersEnabled && !input.prayerPaused) {
      for (const prayer of PRAYER_KEYS) {
        const at = instant(prayer, -input.minutesBefore);
        if (at > now && !input.log[dateKey]?.[prayer]) {
          reminders.push({ id: `prayer-${dateKey}-${prayer}`, kind: 'prayer', prayer, dateKey, at });
        }
      }
    }
    if (input.quranAfter && !input.quranPaused && offset < 7 && !(offset === 0 && input.quranDoneToday)) {
      const at = instant(input.quranAfter, 20);
      if (at > now) reminders.push({ id: `quran-${dateKey}`, kind: 'quran', prayer: input.quranAfter, dateKey, at });
    }
  }
  return reminders.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 60);
};

/** Has this prayer begun? Guards the "Prayed" button on a notification. */
export const hasBegun = (
  now: Date, place: PrayerPlace, method: number, dateKey: string, prayer: PrayerKey, offsets?: Offsets
): boolean => {
  const clock = zonedNow(now, place.timezone);
  const moment = prayerMoment(clock, timesFor(place, method, clock.dateKey, offsets));
  return dateKey < moment.prayerDay || (dateKey === moment.prayerDay && moment.begun.includes(prayer));
};
