import type { SupportedLanguage, UserSettings } from '@/src/types';

export const LANGUAGES: { code: SupportedLanguage; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'sq', name: 'Shqip' },
  { code: 'mk', name: 'Македонски' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'de', name: 'Deutsch' },
  { code: 'bs', name: 'Bosanski' },
];

/** Where each language's Quran translation comes from. Shown in the settings. */
export const QURAN_SOURCES: Record<SupportedLanguage, string> = {
  en: 'Saheeh International (Tanzil.net)',
  sq: 'Hasan Nahi (QuranEnc.com)',
  mk: 'QuranEnc.com',
  tr: 'Rowwad (QuranEnc.com)',
  de: 'Frank Bubenheim & Nadeem Elyas (Tanzil.net)',
  bs: 'Besim Korkut (Tanzil.net)',
};

export const HADITH_ARABIC: Record<string, string> = {
  bukhari: 'صحيح البخاري',
  muslim: 'صحيح مسلم',
  encyclopedia: 'موسوعة الأحاديث النبوية',
};

export const DEFAULT_SETTINGS: UserSettings = {
  hasCompletedOnboarding: false,
  gender: null,
  language: 'en',
  location: null,
  prayerCalculationMethod: 3,
  prayerOffsets: {},
  prayerNotificationsEnabled: true,
  notificationMinutesBefore: 0,
  reminderSound: true,
  quranReminderAfter: null,
  hijriAdjust: 0,
  theme: 'system',
};
