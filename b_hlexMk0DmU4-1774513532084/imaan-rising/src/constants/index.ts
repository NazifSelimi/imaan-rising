/**
 * ImaanRising - Application Constants
 * 
 * Centralized constants for easy configuration and maintenance.
 * 
 * TODO for Laravel Backend Integration:
 * - API_BASE_URL should point to your Laravel backend
 * - You may want to fetch some of these from your backend config endpoint
 */

import type { 
  SupportedLanguage, 
  LanguageOption, 
  CalculationMethod,
  QuranTranslation,
  QuranReciter 
} from '@/src/types';

// ============================================
// API ENDPOINTS
// ============================================

/**
 * Base URLs for external APIs
 * 
 * TODO for Laravel Backend:
 * Replace these with your Laravel API endpoints once ready.
 * Your Laravel backend can proxy these APIs for:
 * - Caching responses to reduce API calls
 * - Adding authentication
 * - Combining multiple API calls
 * - Offline data support
 */
export const API_URLS = {
  // Your Laravel backend (update when ready)
  BACKEND: process.env.EXPO_PUBLIC_API_URL || 'https://api.imaanrising.com',
  
  // Quran API - https://alquran.cloud/api
  QURAN: 'https://api.alquran.cloud/v1',
  
  // Prayer Times API - https://aladhan.com/prayer-times-api
  PRAYER_TIMES: 'https://api.aladhan.com/v1',
  
  // Hadith API - https://github.com/fawazahmed0/hadith-api
  HADITH: 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1',
} as const;

// ============================================
// LANGUAGE CONFIGURATION
// ============================================

/**
 * Supported languages configuration
 * Ordered by priority/usage
 */
export const LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    englishName: 'English',
    rtl: false,
    flag: '🇬🇧',
  },
  {
    code: 'sq',
    name: 'Shqip',
    englishName: 'Albanian',
    rtl: false,
    flag: '🇦🇱',
  },
  {
    code: 'mk',
    name: 'Македонски',
    englishName: 'Macedonian',
    rtl: false,
    flag: '🇲🇰',
  },
  {
    code: 'tr',
    name: 'Türkçe',
    englishName: 'Turkish',
    rtl: false,
    flag: '🇹🇷',
  },
  {
    code: 'de',
    name: 'Deutsch',
    englishName: 'German',
    rtl: false,
    flag: '🇩🇪',
  },
  {
    code: 'bs',
    name: 'Bosanski',
    englishName: 'Bosnian',
    rtl: false,
    flag: '🇧🇦',
  },
];

/**
 * Default language
 */
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

// ============================================
// PRAYER CALCULATION METHODS
// ============================================

/**
 * Calculation methods with descriptions
 * 
 * Regional recommendations:
 * - Balkans (Kosovo, Albania, Macedonia): MWL (3) or Custom
 * - Turkey: Diyanet (13)
 * - Germany/Switzerland: MWL (3) or Egyptian (5)
 */
export const CALCULATION_METHODS: Array<{
  id: CalculationMethod;
  name: string;
  description: string;
  regions: string[];
}> = [
  {
    id: 3,
    name: 'Muslim World League',
    description: 'Fajr: 18°, Isha: 17°',
    regions: ['Kosovo', 'Albania', 'Macedonia', 'Germany', 'Switzerland', 'Europe'],
  },
  {
    id: 13,
    name: 'Diyanet İşleri Başkanlığı',
    description: 'Turkish Religious Authority',
    regions: ['Turkey'],
  },
  {
    id: 5,
    name: 'Egyptian General Authority',
    description: 'Fajr: 19.5°, Isha: 17.5°',
    regions: ['Egypt', 'Africa', 'Europe'],
  },
  {
    id: 2,
    name: 'ISNA',
    description: 'Islamic Society of North America - Fajr: 15°, Isha: 15°',
    regions: ['North America'],
  },
  {
    id: 4,
    name: 'Umm Al-Qura',
    description: 'Makkah - Fajr: 18.5°, Isha: 90min after Maghrib',
    regions: ['Saudi Arabia'],
  },
  {
    id: 1,
    name: 'University of Islamic Sciences, Karachi',
    description: 'Fajr: 18°, Isha: 18°',
    regions: ['Pakistan', 'South Asia'],
  },
];

/**
 * Default calculation method for different countries
 */
export const COUNTRY_CALCULATION_METHODS: Record<string, CalculationMethod> = {
  XK: 3,  // Kosovo
  AL: 3,  // Albania
  MK: 3,  // North Macedonia
  TR: 13, // Turkey
  DE: 3,  // Germany
  CH: 3,  // Switzerland
  AT: 3,  // Austria
  BA: 3,  // Bosnia
  // Add more as needed
};

// ============================================
// QURAN CONFIGURATION
// ============================================

/**
 * Total statistics for the Quran
 */
export const QURAN_STATS = {
  TOTAL_SURAHS: 114,
  TOTAL_AYAHS: 6236,
  TOTAL_JUZS: 30,
  TOTAL_PAGES: 604,
} as const;

/**
 * Available Quran translations mapped to our supported languages
 * 
 * TODO for Laravel Backend:
 * You might want to host translations yourself for:
 * - Faster loading
 * - Offline support
 * - Custom translations (especially for Albanian/Macedonian)
 */
export const QURAN_TRANSLATIONS: QuranTranslation[] = [
  // English
  {
    identifier: 'en.sahih',
    language: 'en',
    name: 'Saheeh International',
    englishName: 'Saheeh International',
    type: 'translation',
  },
  {
    identifier: 'en.pickthall',
    language: 'en',
    name: 'Pickthall',
    englishName: 'Muhammad Pickthall',
    type: 'translation',
  },
  // Albanian
  {
    identifier: 'sq.ahmeti',
    language: 'sq',
    name: 'Feti Mehdiu',
    englishName: 'Albanian - Feti Mehdiu',
    type: 'translation',
  },
  {
    identifier: 'sq.nahi',
    language: 'sq',
    name: 'Hasan Nahi',
    englishName: 'Albanian - Hasan Nahi',
    type: 'translation',
  },
  // Turkish
  {
    identifier: 'tr.diyanet',
    language: 'tr',
    name: 'Diyanet İşleri',
    englishName: 'Turkish - Diyanet',
    type: 'translation',
  },
  {
    identifier: 'tr.yazir',
    language: 'tr',
    name: 'Elmalılı Hamdi Yazır',
    englishName: 'Turkish - Elmalılı',
    type: 'translation',
  },
  // German
  {
    identifier: 'de.aburida',
    language: 'de',
    name: 'Abu Rida',
    englishName: 'German - Abu Rida',
    type: 'translation',
  },
  {
    identifier: 'de.bubenheim',
    language: 'de',
    name: 'Bubenheim & Elyas',
    englishName: 'German - Bubenheim',
    type: 'translation',
  },
  // Bosnian
  {
    identifier: 'bs.mlivo',
    language: 'bs',
    name: 'Mustafa Mlivo',
    englishName: 'Bosnian - Mlivo',
    type: 'translation',
  },
  {
    identifier: 'bs.korkut',
    language: 'bs',
    name: 'Besim Korkut',
    englishName: 'Bosnian - Korkut',
    type: 'translation',
  },
  // Macedonian - may need custom translation
  // TODO: Add Macedonian translation when available
];

/**
 * Available Quran reciters
 */
export const QURAN_RECITERS: QuranReciter[] = [
  {
    identifier: 'ar.alafasy',
    name: 'مشاري العفاسي',
    englishName: 'Mishary Rashid Alafasy',
    style: 'Murattal',
  },
  {
    identifier: 'ar.abdulbasit',
    name: 'عبد الباسط عبد الصمد',
    englishName: 'Abdul Basit Abdul Samad',
    style: 'Mujawwad',
  },
  {
    identifier: 'ar.husary',
    name: 'محمود خليل الحصري',
    englishName: 'Mahmoud Khalil Al-Husary',
    style: 'Murattal',
  },
  {
    identifier: 'ar.minshawi',
    name: 'محمد صديق المنشاوي',
    englishName: 'Mohamed Siddiq Al-Minshawi',
    style: 'Mujawwad',
  },
  {
    identifier: 'ar.sudais',
    name: 'عبد الرحمن السديس',
    englishName: 'Abdul Rahman Al-Sudais',
    style: 'Murattal',
  },
];

/**
 * Default translations by language
 */
export const DEFAULT_TRANSLATIONS: Record<SupportedLanguage, string> = {
  en: 'en.sahih',
  sq: 'sq.ahmeti',
  mk: 'en.sahih', // Fallback to English until Macedonian is available
  tr: 'tr.diyanet',
  de: 'de.bubenheim',
  bs: 'bs.korkut',
};

// ============================================
// HADITH CONFIGURATION
// ============================================

/**
 * Hadith collection information
 */
export const HADITH_COLLECTIONS = {
  bukhari: {
    id: 'bukhari',
    name: 'Sahih al-Bukhari',
    arabicName: 'صحيح البخاري',
    author: 'Imam Muhammad al-Bukhari',
    hadithCount: 7563,
    description: 'The most authentic collection of Hadith',
  },
  muslim: {
    id: 'muslim',
    name: 'Sahih Muslim',
    arabicName: 'صحيح مسلم',
    author: 'Imam Muslim ibn al-Hajjaj',
    hadithCount: 7500,
    description: 'The second most authentic collection of Hadith',
  },
} as const;

// ============================================
// QIBLA CONFIGURATION
// ============================================

/**
 * Coordinates of the Kaaba in Makkah
 */
export const KAABA_COORDINATES = {
  latitude: 21.4225,
  longitude: 39.8262,
} as const;

// ============================================
// TASBEEH CONFIGURATION
// ============================================

/**
 * Common dhikr phrases with their recommended counts
 */
export const TASBEEH_PRESETS = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللهِ',
    transliteration: 'SubhanAllah',
    translation: 'Glory be to Allah',
    targetCount: 33,
    category: 'afterPrayer' as const,
    reward: 'Say after every prayer',
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ للهِ',
    transliteration: 'Alhamdulillah',
    translation: 'All praise is due to Allah',
    targetCount: 33,
    category: 'afterPrayer' as const,
    reward: 'Say after every prayer',
  },
  {
    id: 'allahuakbar',
    arabic: 'اللهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    translation: 'Allah is the Greatest',
    targetCount: 34,
    category: 'afterPrayer' as const,
    reward: 'Say after every prayer',
  },
  {
    id: 'lailahaillallah',
    arabic: 'لَا إِلَهَ إِلَّا اللهُ',
    transliteration: 'La ilaha illallah',
    translation: 'There is no god but Allah',
    targetCount: 100,
    category: 'general' as const,
    reward: 'Best of remembrance',
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللهَ',
    transliteration: 'Astaghfirullah',
    translation: 'I seek forgiveness from Allah',
    targetCount: 100,
    category: 'general' as const,
    reward: 'Seeking forgiveness',
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    transliteration: 'Allahumma salli ala Muhammad',
    translation: 'O Allah, send blessings upon Muhammad',
    targetCount: 100,
    category: 'general' as const,
    reward: 'Sending blessings on the Prophet ﷺ',
  },
];

// ============================================
// APP CONFIGURATION
// ============================================

/**
 * Default user settings
 */
export const DEFAULT_USER_SETTINGS = {
  hasCompletedOnboarding: false,
  gender: null,
  language: 'en' as SupportedLanguage,
  location: null,
  prayerCalculationMethod: 3 as CalculationMethod,
  prayerNotificationsEnabled: true,
  notificationMinutesBefore: 15,
  quranTranslation: 'en.sahih',
  quranReciter: 'ar.alafasy',
  quranFontSize: 'md' as const,
  showTransliteration: true,
  theme: 'system' as const,
};

/**
 * Hasanat calculation
 * Based on hadith: 10 hasanat per letter of Quran read
 */
export const HASANAT_PER_LETTER = 10;

/**
 * Storage keys for AsyncStorage/SecureStore
 */
export const STORAGE_KEYS = {
  USER_SETTINGS: '@imaanrising/user_settings',
  QURAN_PROGRESS: '@imaanrising/quran_progress',
  PRAYER_TRACKER: '@imaanrising/prayer_tracker',
  TASBEEH_HISTORY: '@imaanrising/tasbeeh_history',
  CACHED_PRAYER_TIMES: '@imaanrising/cached_prayer_times',
  BOOKMARKS: '@imaanrising/bookmarks',
} as const;
