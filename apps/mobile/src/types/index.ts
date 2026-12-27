import type { PrayerKey } from '@/src/lib/core';
import type { Offsets } from '@/src/lib/prayer-times';

export type SupportedLanguage = 'en' | 'sq' | 'mk' | 'tr' | 'de' | 'bs';
export type Gender = 'male' | 'female';
/** Aladhan's numbers for the calculation methods the app offers. */
export type CalculationMethod = 1 | 2 | 3 | 4 | 5 | 13;

export interface UserSettings {
  hasCompletedOnboarding: boolean;
  gender: Gender | null;
  language: SupportedLanguage;
  location: UserLocation | null;
  prayerCalculationMethod: CalculationMethod;
  /** Minutes added to a time so it matches the local mosque. */
  prayerOffsets: Offsets;
  prayerNotificationsEnabled: boolean;
  notificationMinutesBefore: number;
  reminderSound: boolean;
  /** The Quran reminder comes 20 minutes after this prayer; null for none. */
  quranReminderAfter: PrayerKey | null;
  /** -1, 0 or 1 day, where local moon sighting differs. */
  hijriAdjust: number;
  theme: 'light' | 'dark' | 'system';
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  countryCode: string;
  timezone: string;
  calculationMethod?: CalculationMethod;
}

export interface QuranBookmark {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  createdAt: string;
}

export type HadithCollection = 'bukhari' | 'muslim' | 'encyclopedia';
export interface Hadith {
  id: number;
  collection: HadithCollection;
  bookNumber: number;
  hadithNumber: number;
  arabic: string;
  text: string;
  title?: string;
  explanation?: string;
  benefits?: string;
  narrator?: string;
  externalLink?: string;
}
export interface HadithBook {
  number: number;
  name: string;
  hadithCount: number;
}

export interface Dua {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  occasion: string;
  source?: string;
}
export interface AsmaUlHusna {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: string;
  explanation?: string;
}
