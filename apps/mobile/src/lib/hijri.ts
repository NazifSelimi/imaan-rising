/** Umm al-Qura calendar, stored as month lengths so it works offline on every phone. */
import { addDays } from './core';

// One digit per month from 1 Muharram 1446: 0 = 29 days, 1 = 30 days.
const FIRST_YEAR = 1446;
const FIRST_DAY = '2024-07-07';
const LENGTHS =
  '011101100100101110101010010110110101001010110110101001010110111001001101101100100101101101010010101101101010010110101101001010101110100100101111010010010111011001001011011010100101011010101100101011010110010101011101010010011101101001001101110100010110110110010101010110101010010110110101001011011010100101011011010010101101010110010101011011001010011011100100101011101010010011110101001010110110100101010110101010101010101101010100101111';

export interface HijriDay {
  year: number;
  month: number;
  day: number;
}

const dayNumber = (dateKey: string) => Date.parse(`${dateKey}T00:00:00Z`) / 86400000;

/** `adjust` moves the date by a day where local moon sighting differs. */
export const hijriOf = (dateKey: string, adjust = 0): HijriDay | null => {
  let rest = dayNumber(dateKey) + adjust - dayNumber(FIRST_DAY);
  if (rest < 0) return null;
  for (let index = 0; index < LENGTHS.length; index++) {
    const length = 29 + Number(LENGTHS[index]);
    if (rest < length) {
      return { year: FIRST_YEAR + Math.floor(index / 12), month: (index % 12) + 1, day: rest + 1 };
    }
    rest -= length;
  }
  return null;
};

export const gregorianOf = (hijri: HijriDay, adjust = 0): string | null => {
  const index = (hijri.year - FIRST_YEAR) * 12 + hijri.month - 1;
  if (index < 0 || index >= LENGTHS.length) return null;
  let days = hijri.day - 1 - adjust;
  for (let i = 0; i < index; i++) days += 29 + Number(LENGTHS[i]);
  return addDays(FIRST_DAY, days);
};

export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);
