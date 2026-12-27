/**
 * Pure rules for days, prayers, streaks and reading progress.
 * No React, storage or network in here, so every rule can be tested (tests/core.test.ts).
 */

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type TimeKey = PrayerKey | 'sunrise';
export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const TIME_KEYS: TimeKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export type DayTimes = Record<TimeKey, string>;

/** 'prayed' was logged on its own day, 'qada' was made up on a later day. */
export type PrayerStatus = 'prayed' | 'qada';
export type DayLog = Partial<Record<PrayerKey, PrayerStatus>>;
export type PrayerLog = Record<string, DayLog>;

const pad = (value: number) => `${value}`.padStart(2, '0');

// ---------------------------------------------------------------- days

export interface ZonedNow {
  dateKey: string;
  minutes: number;
  seconds: number;
}

/** Wall clock at the given IANA zone. Falls back to the device clock for a bad or missing zone. */
export const zonedNow = (now: Date, timeZone?: string | null): ZonedNow => {
  if (timeZone) {
    try {
      const parts: Record<string, string> = {};
      for (const part of new Intl.DateTimeFormat('en-US', {
        timeZone,
        hourCycle: 'h23',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).formatToParts(now)) {
        parts[part.type] = part.value;
      }
      const hour = Number(parts.hour) % 24;
      if (parts.year && Number.isFinite(hour)) {
        return {
          dateKey: `${parts.year}-${parts.month}-${parts.day}`,
          minutes: hour * 60 + Number(parts.minute),
          seconds: Number(parts.second),
        };
      }
    } catch {
      // Unknown zone: use the device clock below.
    }
  }

  return {
    dateKey: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    minutes: now.getHours() * 60 + now.getMinutes(),
    seconds: now.getSeconds(),
  };
};

/** Calendar arithmetic in UTC, so clock changes can never skip or repeat a day. */
export const addDays = (dateKey: string, amount: number): string => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + amount)).toISOString().slice(0, 10);
};

/** The instant at which the zone's wall clock shows this date and time. */
export const zonedInstant = (dateKey: string, minutes: number, timeZone?: string | null): Date => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const wanted = Date.UTC(year, month - 1, day, 0, minutes);
  if (!timeZone) {
    return new Date(year, month - 1, day, 0, minutes);
  }
  let guess = wanted;
  for (let attempt = 0; attempt < 3; attempt++) {
    const shown = zonedNow(new Date(guess), timeZone);
    const [y, m, d] = shown.dateKey.split('-').map(Number);
    const difference = wanted - Date.UTC(y, m - 1, d, 0, shown.minutes);
    if (difference === 0) break;
    guess += difference;
  }
  return new Date(guess);
};

// ------------------------------------------------------------- prayers

export const toMinutes = (time?: string | null): number | null => {
  const match = time?.match(/(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

export interface PrayerMoment {
  /** The day the prayers on screen belong to. Until Fajr begins this is still yesterday. */
  prayerDay: string;
  /** Prayers of prayerDay whose time has begun. */
  begun: PrayerKey[];
  current: TimeKey;
  next: TimeKey;
  secondsUntilNext: number;
}

/** `today` holds the times of now.dateKey; `tomorrowFajr` is used once Isha has begun. */
export const prayerMoment = (now: ZonedNow, today: DayTimes, tomorrowFajr?: string): PrayerMoment => {
  const at = (key: TimeKey) => {
    const minutes = toMinutes(today[key]) ?? 0;
    // In northern summers Isha can fall after midnight: it then belongs to the end of this day.
    return key === 'isha' && minutes < (toMinutes(today.maghrib) ?? 0) ? minutes + 1440 : minutes;
  };
  const secondsNow = now.minutes * 60 + now.seconds;
  const nextIndex = TIME_KEYS.findIndex((key) => at(key) * 60 > secondsNow);

  if (nextIndex === 0) {
    return {
      prayerDay: addDays(now.dateKey, -1),
      begun: [...PRAYER_KEYS],
      current: 'isha',
      next: 'fajr',
      secondsUntilNext: at('fajr') * 60 - secondsNow,
    };
  }
  if (nextIndex === -1) {
    const fajr = toMinutes(tomorrowFajr) ?? at('fajr');
    return {
      prayerDay: now.dateKey,
      begun: [...PRAYER_KEYS],
      current: 'isha',
      next: 'fajr',
      secondsUntilNext: (1440 + fajr) * 60 - secondsNow,
    };
  }
  return {
    prayerDay: now.dateKey,
    begun: PRAYER_KEYS.filter((key) => at(key) * 60 <= secondsNow),
    current: TIME_KEYS[nextIndex - 1],
    next: TIME_KEYS[nextIndex],
    secondsUntilNext: at(TIME_KEYS[nextIndex]) * 60 - secondsNow,
  };
};

export const loggedCount = (day?: DayLog): number =>
  PRAYER_KEYS.reduce((sum, key) => sum + (day?.[key] ? 1 : 0), 0);

export const togglePrayer = (
  log: PrayerLog,
  dateKey: string,
  prayer: PrayerKey,
  prayerDay: string
): PrayerLog => {
  if (dateKey > prayerDay) return log;
  const day = { ...log[dateKey] };
  if (day[prayer]) delete day[prayer];
  else day[prayer] = dateKey === prayerDay ? 'prayed' : 'qada';
  return { ...log, [dateKey]: day };
};

// ------------------------------------------------------------- streaks

export interface StreakResult {
  current: number;
  longest: number;
}

/**
 * Always worked out from the log and never stored, so it cannot drift.
 * Today only ever adds to a streak; paused days neither add nor break.
 */
export const streakOf = (
  completeDays: Iterable<string>,
  today: string,
  pausedDays: Iterable<string> = []
): StreakResult => {
  const complete = new Set([...completeDays].filter((day) => day <= today));
  const paused = new Set(pausedDays);

  let current = 0;
  if (complete.size > 0) {
    const first = [...complete].sort()[0];
    if (complete.has(today)) current += 1;
    for (let day = addDays(today, -1); day >= first; day = addDays(day, -1)) {
      if (complete.has(day)) current += 1;
      else if (!paused.has(day)) break;
    }
  }

  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of [...complete].sort()) {
    let linked = false;
    if (previous) {
      let cursor = addDays(previous, 1);
      while (cursor < day && paused.has(cursor)) cursor = addDays(cursor, 1);
      linked = cursor === day;
    }
    run = linked ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }

  return { current, longest: Math.max(longest, current) };
};

/** `goals` holds the prayers a day's streak was watching; without an entry it is all five. */
export type PrayerGoals = Record<string, PrayerKey[]>;
export const isPrayerDayComplete = (log: PrayerLog, day: string, goals: PrayerGoals = {}): boolean =>
  (goals[day] ?? PRAYER_KEYS).every((key) => Boolean(log[day]?.[key]));

export const completePrayerDays = (log: PrayerLog, goals: PrayerGoals = {}): string[] =>
  Object.keys(log).filter((day) => isPrayerDayComplete(log, day, goals));

/** Every day covered by the given pauses; an open pause runs up to today. */
export interface Pause {
  from: string;
  to: string | null;
}
export const pausedDays = (pauses: Pause[], today: string): string[] => {
  const days: string[] = [];
  for (const pause of pauses) {
    const end = pause.to && pause.to < today ? pause.to : today;
    for (let day = pause.from; day <= end; day = addDays(day, 1)) days.push(day);
  }
  return days;
};

// ------------------------------------------------------------- reading

/** Sorted, non-overlapping inclusive ranges of ayahs read in one surah. */
export type Ranges = [number, number][];

export const addToRanges = (ranges: Ranges = [], ayah: number): Ranges => {
  if (ranges.some(([from, to]) => ayah >= from && ayah <= to)) return ranges;
  const sorted: Ranges = [...ranges, [ayah, ayah] as [number, number]].sort((a, b) => a[0] - b[0]);
  const merged: Ranges = [];
  for (const [from, to] of sorted) {
    const last = merged[merged.length - 1];
    if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to);
    else merged.push([from, to]);
  }
  return merged;
};

export const rangesCount = (ranges: Ranges = []): number =>
  ranges.reduce((sum, [from, to]) => sum + to - from + 1, 0);

export interface ReadingDay {
  /** Distinct ayahs read that day, as "surah:ayah". Emptied once the day is over. */
  refs: string[];
  count: number;
  goal: number;
}
export type ReadingLog = Record<string, ReadingDay>;

export const recordAyah = (
  log: ReadingLog,
  today: string,
  surah: number,
  ayah: number,
  goal: number
): ReadingLog => {
  const ref = `${surah}:${ayah}`;
  const day = log[today] ?? { refs: [], count: 0, goal };
  if (day.refs.includes(ref)) return log;
  const next: ReadingLog = {};
  for (const [key, value] of Object.entries(log)) {
    next[key] = key === today || value.refs.length === 0 ? value : { ...value, refs: [] };
  }
  const refs = [...day.refs, ref];
  // A goal already met today stays met, even if it is raised later in the day.
  const met = day.count >= day.goal && day.count > 0;
  next[today] = { refs, count: refs.length, goal: met ? day.goal : goal };
  return next;
};

export const completeReadingDays = (log: ReadingLog): string[] =>
  Object.keys(log).filter((day) => log[day].count > 0 && log[day].count >= log[day].goal);
