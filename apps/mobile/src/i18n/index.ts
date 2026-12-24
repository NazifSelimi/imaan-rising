/**
 * ImaanRising - Internationalization (i18n) Configuration
 * 
 * Supports multiple languages for the Balkan/European Muslim community:
 * - English (en) - Default
 * - Albanian (sq) - Kosovo, Albania, Macedonia
 * - Macedonian (mk) - North Macedonia
 * - Turkish (tr) - Turkey
 * - German (de) - Germany, Switzerland, Austria
 * - Bosnian (bs) - Bosnia
 * 
 * Uses i18next with react-i18next for React Native integration.
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 1. You can host translations on your backend for dynamic updates:
 * 
 *    Route::get('/translations/{locale}', function ($locale) {
 *      return Cache::remember("translations_{$locale}", 86400, function () use ($locale) {
 *        return Translation::where('locale', $locale)->pluck('value', 'key');
 *      });
 *    });
 * 
 * 2. Or use a translation management platform and sync to backend
 * 
 * Usage in components:
 * 
 *    import { useTranslation } from 'react-i18next';
 *    
 *    const MyComponent = () => {
 *      const { t } = useTranslation();
 *      return <Text>{t('common.welcome')}</Text>;
 *    };
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { DEFAULT_LANGUAGE, LANGUAGES } from '@/src/constants';

// Import translation files
import en from './locales/en.json';
import sq from './locales/sq.json';
import mk from './locales/mk.json';
import tr from './locales/tr.json';
import de from './locales/de.json';
import bs from './locales/bs.json';

type TranslationTree = Record<string, any>;

const LEGACY_KEY_MAP: Record<string, string> = {
  'common.ok': 'common.done',
  'common.share': 'settings.share',
  'common.copy': 'common.save',
  'common.previous': 'common.back',
  'common.male': 'onboarding.gender.male',
  'common.female': 'onboarding.gender.female',
  'common.or': 'common.welcome',
  'common.noResults': 'hadith.noResults',
  'onboarding.selectLanguage': 'onboarding.language.title',
  'onboarding.languageDescription': 'onboarding.language.subtitle',
  'onboarding.selectGender': 'onboarding.gender.title',
  'onboarding.genderDescription': 'onboarding.gender.subtitle',
  'onboarding.genderInfo': 'onboarding.gender.subtitle',
  'onboarding.selectLocation': 'onboarding.location.title',
  'onboarding.locationDescription': 'onboarding.location.subtitle',
  'onboarding.autoDetect': 'onboarding.location.detectLocation',
  'onboarding.useGPS': 'onboarding.location.detectLocation',
  'onboarding.complete': 'onboarding.complete.startButton',
  'onboarding.searchCity': 'common.search',
  'onboarding.locationRequired': 'onboarding.location.permissionDenied',
  'onboarding.bismillah': 'common.welcome',
  'onboarding.tagline': 'onboarding.welcome.description',
  'onboarding.feature1': 'tabs.quran',
  'onboarding.feature2': 'tabs.prayer',
  'onboarding.feature3': 'tasbeeh.title',
  'onboarding.getStarted': 'common.continue',
  'onboarding.disclaimer': 'onboarding.complete.subtitle',
  'prayer.loadingTimes': 'common.loading',
  'prayer.nextPrayer': 'home.nextPrayer',
  'prayer.remaining': 'prayer.timeUntil',
  'prayer.todayProgress': 'home.todayProgress',
  'prayer.dayStreak': 'prayer.tracker.streak',
  'prayer.todayTimes': 'prayer.title',
  'prayer.viewMonthly': 'prayer.calendar.monthly',
  'quran.complete': 'quran.progress.completed',
  'quran.hasanat': 'home.hasanat.title',
  'quran.versesRead': 'home.ayahsRead',
  'quran.surahsStarted': 'quran.progress.completedSurahs',
  'quran.continueReading': 'home.continueReading',
  'quran.surahs': 'quran.surahList',
  'quran.searchSurah': 'quran.searchPlaceholder',
  'quran.readerSettings': 'quran.settings.title',
  'quran.arabicFontSize': 'quran.settings.fontSize',
  'quran.showTranslation': 'quran.settings.showTranslation',
  'quran.showTransliteration': 'quran.settings.showTransliteration',
  'hadith.loadingBooks': 'common.loading',
  'hadith.loadingHadiths': 'common.loading',
  'hadith.noBooksFound': 'hadith.noResults',
  'hadith.noBooksAvailable': 'hadith.noResults',
  'hadith.noHadithsFound': 'hadith.noResults',
  'hadith.failedToLoad': 'errors.generic',
  'hadith.explore': 'hadith.collections',
  'hadith.randomHadith': 'hadith.random',
  'hadith.dailyHadith': 'hadith.daily',
  'hadith.history': 'tasbeeh.history',
  'hadith.searchBooks': 'common.search',
  'hadith.infoNote': 'hadith.reference',
  'hadith.addToFavorites': 'hadith.favorite',
  'hadith.removeFromFavorites': 'common.delete',
  'qibla.title': 'prayer.qibla.title',
  'qibla.facingQibla': 'prayer.qibla.facing',
  'qibla.qiblaAt': 'prayer.qibla.degrees',
  'qibla.distanceToKaaba': 'prayer.qibla.distance',
  'qibla.calibrating': 'prayer.qibla.calibrate',
  'qibla.direction': 'qibla.direction',
  'qibla.kaaba': 'qibla.kaaba',
  'qibla.rotateDevice': 'qibla.rotateDevice',
  'qibla.accuracy': 'qibla.accuracy',
  'qibla.highAccuracy': 'qibla.highAccuracy',
  'qibla.mediumAccuracy': 'qibla.mediumAccuracy',
  'qibla.lowAccuracy': 'qibla.lowAccuracy',
  'qibla.locationPermissionDenied': 'qibla.locationPermissionDenied',
  'qibla.magnetometerUnavailable': 'qibla.magnetometerUnavailable',
  'qibla.initError': 'qibla.initError',
  'qibla.calibrationTip': 'qibla.calibrationTip',
  'asmaUlHusna.title': 'names.title',
  'asmaUlHusna.subtitle': 'names.subtitle',
  'asmaUlHusna.search': 'common.search',
  'asmaUlHusna.noResults': 'common.noResults',
  'duas.subtitle': 'duas.translation',
  'duas.search': 'common.search',
  'duas.selectCategory': 'duas.title',
  'duas.noResults': 'common.noResults',
  'calendar.loading': 'common.loading',
  'calendar.today': 'calendar.today',
  'calendar.upcomingEvents': 'calendar.importantDates',
  'calendar.noUpcomingEvents': 'common.noResults',
  'calendar.hijriMonths': 'calendar.hijriMonths',
  'calendar.blessedDays': 'calendar.blessedDays',
  'tasbeeh.today': 'common.today',
  'tasbeeh.totalDhikr': 'tasbeeh.totalToday',
  'tasbeeh.streak': 'prayer.tracker.streak',
  'tasbeeh.tapToCount': 'tasbeeh.title',
  'tasbeeh.changeDhikr': 'tasbeeh.presets',
  'tasbeeh.complete': 'tasbeeh.completed',
  'quran.noBookmarks': 'quran.bookmark.noBookmarks',
};

const FALLBACK_VALUES: Record<string, string> = {
  'common.ok': 'OK',
  'common.share': 'Share',
  'common.copy': 'Copy',
  'common.previous': 'Previous',
  'common.male': 'Male',
  'common.female': 'Female',
  'common.or': 'or',
  'common.noResults': 'No results',
  'onboarding.searchCity': 'Search city',
  'onboarding.locationRequired': 'Please select a location to continue.',
  'onboarding.bismillah': 'In the name of Allah, the Most Merciful, the Most Compassionate',
  'onboarding.tagline': 'Your companion for spiritual growth and connection with Allah',
  'onboarding.feature1': 'Read Quran daily',
  'onboarding.feature2': 'Track prayer times',
  'onboarding.feature3': 'Build dhikr habits',
  'onboarding.getStarted': 'Get started',
  'onboarding.disclaimer': 'You can change these settings later.',
  'prayer.loadingTimes': 'Loading prayer times...',
  'prayer.nextPrayer': 'Next prayer',
  'prayer.remaining': 'Remaining',
  'prayer.todayProgress': 'Today progress',
  'prayer.dayStreak': 'day streak',
  'prayer.todayTimes': 'Today times',
  'prayer.viewMonthly': 'View monthly',
  'prayer.notification.title': 'prayer.notifications.title',
  'prayer.notification.bodyBefore': 'prayer.notifications.bodyBefore',
  'prayer.notification.bodyNow': 'prayer.notifications.bodyNow',
  'prayer.notification.test.body': 'prayer.notifications.testBody',
  'hadith.loadingBooks': 'Loading books...',
  'hadith.loadingHadiths': 'Loading hadiths...',
  'hadith.failedToLoad': 'Failed to load content.',
  'hadith.explore': 'Explore',
  'hadith.dailyHadith': 'Hadith of the Day',
  'hadith.randomHadith': 'Random hadith',
  'hadith.history': 'History',
  'hadith.searchBooks': 'Search books',
  'hadith.infoNote': 'Authentic collections only',
  'hadith.addToFavorites': 'Add to favorites',
  'hadith.removeFromFavorites': 'Remove from favorites',
  'qibla.calibrating': 'Calibrating compass...',
  'qibla.direction': 'Direction',
  'qibla.kaaba': 'Kaaba',
  'qibla.rotateDevice': 'Rotate your device to align with the Qibla',
  'qibla.accuracy': 'Accuracy',
  'qibla.highAccuracy': 'High',
  'qibla.mediumAccuracy': 'Medium',
  'qibla.lowAccuracy': 'Low',
  'qibla.locationPermissionDenied': 'Location permission is required to calculate Qibla.',
  'qibla.magnetometerUnavailable': 'Compass is unavailable on this device.',
  'qibla.initError': 'Unable to initialize Qibla direction.',
  'qibla.calibrationTip': 'Move your phone in a figure-eight motion to improve compass accuracy.',
  'tasbeeh.tapToCount': 'Tap to count',
  'tasbeeh.changeDhikr': 'Change dhikr',
  'tasbeeh.complete': 'Complete',
  'quran.noBookmarks': 'No bookmarks yet',
};

const getByPath = (source: TranslationTree, path: string): unknown =>
  path.split('.').reduce<unknown>((current, key) => {
    if (current && typeof current === 'object' && key in (current as TranslationTree)) {
      return (current as TranslationTree)[key];
    }

    return undefined;
  }, source);

const setByPath = (source: TranslationTree, path: string, value: unknown) => {
  const keys = path.split('.');
  let current: TranslationTree = source;

  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      current[key] = value;
      return;
    }

    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {};
    }

    current = current[key] as TranslationTree;
  });
};

const withCompatibilityKeys = (locale: TranslationTree): TranslationTree => {
  const enriched = JSON.parse(JSON.stringify(locale)) as TranslationTree;

  Object.entries(LEGACY_KEY_MAP).forEach(([legacyKey, modernKey]) => {
    if (getByPath(enriched, legacyKey) !== undefined) {
      return;
    }

    const modernValue = getByPath(enriched, modernKey);
    if (modernValue !== undefined) {
      setByPath(enriched, legacyKey, modernValue);
      return;
    }

    if (legacyKey in FALLBACK_VALUES) {
      setByPath(enriched, legacyKey, FALLBACK_VALUES[legacyKey]);
    }
  });

  Object.entries(FALLBACK_VALUES).forEach(([key, value]) => {
    if (getByPath(enriched, key) === undefined) {
      setByPath(enriched, key, value);
    }
  });

  return enriched;
};

const resolveCompatibilityValue = (language: string, key: string): string | undefined => {
  const normalizedLanguage = language.split('-')[0];
  const locale =
    (resources as Record<string, { translation: TranslationTree }>)[normalizedLanguage]?.translation ??
    (resources as Record<string, { translation: TranslationTree }>)[DEFAULT_LANGUAGE]?.translation;

  const mappedKey = LEGACY_KEY_MAP[key];
  if (mappedKey) {
    const mappedValue = getByPath(locale, mappedKey);
    if (typeof mappedValue === 'string') {
      return mappedValue;
    }
  }

  const fallbackValue = FALLBACK_VALUES[key];
  if (fallbackValue) {
    return fallbackValue;
  }

  return undefined;
};

/**
 * Translation resources
 */
const resources = {
  en: { translation: withCompatibilityKeys(en as TranslationTree) },
  sq: { translation: withCompatibilityKeys(sq as TranslationTree) },
  mk: { translation: withCompatibilityKeys(mk as TranslationTree) },
  tr: { translation: withCompatibilityKeys(tr as TranslationTree) },
  de: { translation: withCompatibilityKeys(de as TranslationTree) },
  bs: { translation: withCompatibilityKeys(bs as TranslationTree) },
};

/**
 * Detect device language and match to supported languages
 */
const getDeviceLanguage = (): string => {
  const deviceLocale = Localization.getLocales()[0]?.languageCode || 'en';
  
  // Check if device language is supported
  const isSupported = LANGUAGES.some((lang) => lang.code === deviceLocale);
  
  return isSupported ? deviceLocale : DEFAULT_LANGUAGE;
};

/**
 * Initialize i18next
 */
if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: getDeviceLanguage(),
      fallbackLng: DEFAULT_LANGUAGE,
      
      interpolation: {
        escapeValue: false, // React Native handles escaping
      },
      
      // Namespace configuration
      defaultNS: 'translation',
      ns: ['translation'],
      
      // React options
      react: {
        useSuspense: false, // Disable suspense for React Native
      },

      parseMissingKeyHandler: (key) => {
        return resolveCompatibilityValue(i18n.language || DEFAULT_LANGUAGE, key) ?? key;
      },
      
      // Keep mobile logs readable during phone testing.
      debug: false,
    });
}

/**
 * Change language function
 * Call this when user selects a new language
 * 
 * @param languageCode - Language code to switch to
 */
export const changeLanguage = async (languageCode: string): Promise<void> => {
  await i18n.changeLanguage(languageCode);
};

/**
 * Get current language
 */
export const getCurrentLanguage = (): string => {
  return i18n.language;
};

/**
 * Check if current language is RTL
 * Note: None of our current languages are RTL, but keeping for future Arabic support
 */
export const isRTL = (): boolean => {
  const currentLang = LANGUAGES.find((lang) => lang.code === i18n.language);
  return currentLang?.rtl || false;
};

export default i18n;
