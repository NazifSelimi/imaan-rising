/** Prayer times worked out on the phone. No network is involved, so they are always there. */
import { CalculationMethod, Coordinates, HighLatitudeRule, PrayerTimes } from 'adhan';
import { TIME_KEYS, toMinutes, zonedNow, type DayTimes, type TimeKey } from './core';
import { hijriOf } from './hijri';

export type Offsets = Partial<Record<TimeKey, number>>;

export interface PrayerPlace {
  latitude: number;
  longitude: number;
  timezone?: string | null;
}

const METHODS: Record<number, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>> = {
  1: CalculationMethod.Karachi,
  2: CalculationMethod.NorthAmerica,
  3: CalculationMethod.MuslimWorldLeague,
  4: CalculationMethod.UmmAlQura,
  5: CalculationMethod.Egyptian,
  13: CalculationMethod.Turkey,
};

const cache = new Map<string, DayTimes>();

const shift = (time: string, minutes: number): string => {
  const total = ((toMinutes(time) ?? 0) + minutes + 1440) % 1440;
  return `${`${Math.floor(total / 60)}`.padStart(2, '0')}:${`${total % 60}`.padStart(2, '0')}`;
};

export const timesFor = (place: PrayerPlace, method: number, dateKey: string, offsets: Offsets = {}): DayTimes => {
  const key = JSON.stringify([place.latitude, place.longitude, place.timezone, method, dateKey, offsets]);
  const known = cache.get(key);
  if (known) return known;

  const parameters = (METHODS[method] ?? METHODS[3])();
  // Without this, summer nights in Germany and further north have no Fajr or Isha at all.
  parameters.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  // In Ramadan, Umm al-Qura sets Isha two hours after Maghrib instead of 90 minutes.
  if (method === 4 && hijriOf(dateKey)?.month === 9) parameters.adjustments.isha += 30;

  const [year, month, day] = dateKey.split('-').map(Number);
  const result = new PrayerTimes(
    new Coordinates(place.latitude, place.longitude),
    new Date(year, month - 1, day),
    parameters
  );
  const times = {} as DayTimes;
  for (const name of TIME_KEYS) {
    const { minutes } = zonedNow(result[name], place.timezone);
    times[name] = shift(`${Math.floor(minutes / 60)}:${`${minutes % 60}`.padStart(2, '0')}`, offsets[name] ?? 0);
  }

  if (cache.size > 400) cache.clear();
  cache.set(key, times);
  return times;
};
