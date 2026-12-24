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
import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

const DEFAULT_LOCAL_API_PORT = '8000';
const DEFAULT_LOCAL_API_PATH = '/api';
const DEFAULT_BACKEND_URL = 'https://api.imaanrising.com/api';
const LOCAL_ONLY_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1']);
const PRIVATE_IP_PATTERNS = [
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
];

const isLocalOnlyHostname = (hostname?: string | null): boolean => {
  if (!hostname) {
    return true;
  }

  return LOCAL_ONLY_HOSTNAMES.has(hostname);
};

const isPrivateLanHostname = (hostname?: string | null): boolean => {
  if (!hostname || isLocalOnlyHostname(hostname)) {
    return false;
  }

  return PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(hostname)) || hostname.endsWith('.local');
};

const getExpoBundleUrl = (): string | null => {
  const sourceCode = NativeModules.SourceCode as { scriptURL?: string } | undefined;
  return sourceCode?.scriptURL ?? null;
};

const parseHostname = (value?: string | null): string | null => {
  if (!value) {
    return null;
  }

  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return null;
  }

  try {
    const normalizedValue = trimmedValue.includes('://') ? trimmedValue : `http://${trimmedValue}`;
    const parsedUrl = new URL(normalizedValue);

    return parsedUrl.hostname || null;
  } catch {
    return null;
  }
};

const getExpoHostCandidates = (): Array<string | null | undefined> => [
  Constants.expoConfig?.hostUri,
  Constants.experienceUrl,
  Constants.linkingUri,
  getExpoBundleUrl(),
];

const getExpoDevHostname = (): string | null => {
  if (Platform.OS === 'web' || !__DEV__) {
    return null;
  }

  for (const candidate of getExpoHostCandidates()) {
    const hostname = parseHostname(candidate);
    if (isPrivateLanHostname(hostname)) {
      return hostname;
    }
  }

  return null;
};

const getLocalBackendUrl = (): string | null => {
  const hostname = getExpoDevHostname();
  if (!hostname) {
    return null;
  }

  return `http://${hostname}:${DEFAULT_LOCAL_API_PORT}${DEFAULT_LOCAL_API_PATH}`;
};

const resolveBackendUrl = (): string => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const localBackendUrl = getLocalBackendUrl();

  if (!configuredUrl) {
    return localBackendUrl ?? DEFAULT_BACKEND_URL;
  }

  if (Platform.OS === 'web' || !__DEV__) {
    return configuredUrl;
  }

  try {
    const parsedConfiguredUrl = new URL(configuredUrl);
    if (!isLocalOnlyHostname(parsedConfiguredUrl.hostname) || !localBackendUrl) {
      return configuredUrl;
    }

    const parsedLocalBackendUrl = new URL(localBackendUrl);
    parsedConfiguredUrl.protocol = parsedLocalBackendUrl.protocol;
    parsedConfiguredUrl.hostname = parsedLocalBackendUrl.hostname;

    if (!parsedConfiguredUrl.port) {
      parsedConfiguredUrl.port = parsedLocalBackendUrl.port;
    }

    return parsedConfiguredUrl.toString().replace(/\/$/, '');
  } catch {
    return configuredUrl;
  }
};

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
  BACKEND: resolveBackendUrl(),
  
  // Quran API - https://alquran.cloud/api
  QURAN: 'https://api.alquran.cloud/v1',
  
  // Prayer Times API - https://aladhan.com/prayer-times-api
  PRAYER_TIMES: 'https://api.aladhan.com/v1',
  
  // Hadith API - https://github.com/fawazahmed0/hadith-api
  HADITH: 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1',
} as const;

if (__DEV__ && Platform.OS !== 'web') {
  console.log(`[API Config] Backend base URL: ${API_URLS.BACKEND}`);

  if (API_URLS.BACKEND === DEFAULT_BACKEND_URL) {
    console.warn(
      '[API Config] No LAN dev host detected. Set EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:8000/api if auto-detection does not work on this connection.'
    );
  }
}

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

export const SUPPORTED_LANGUAGES = LANGUAGES;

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

export const RECITERS = QURAN_RECITERS.map((reciter) => ({
  id: reciter.identifier,
  name: reciter.englishName,
  arabicName: reciter.name,
}));

/**
 * Default translations by language
 */
export const DEFAULT_TRANSLATIONS: Record<SupportedLanguage, string> = {
  en: 'en.sahih',
  sq: 'sq.ahmeti',
  mk: 'mk.quranenc',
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
  encyclopedia: {
    id: 'encyclopedia',
    name: 'Authentic Hadith Encyclopedia',
    arabicName: 'موسوعة الأحاديث النبوية',
    author: 'Curated multilingual sources',
    hadithCount: 0,
    description: 'Curated authentic hadiths with explanations and benefits',
  },
} as const;

export const PRESET_CITIES = [
  {
    name: 'Skopje',
    city: 'Skopje',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 41.9981,
    longitude: 21.4254,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Gostivar',
    city: 'Gostivar',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 41.7968,
    longitude: 20.9082,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Tetovo',
    city: 'Tetovo',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 42.0097,
    longitude: 20.9716,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Kumanovo',
    city: 'Kumanovo',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 42.1322,
    longitude: 21.7144,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Ohrid',
    city: 'Ohrid',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 41.1231,
    longitude: 20.8016,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Struga',
    city: 'Struga',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 41.1770,
    longitude: 20.6778,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Bitola',
    city: 'Bitola',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 41.0314,
    longitude: 21.3347,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Kicevo',
    city: 'Kicevo',
    country: 'North Macedonia',
    countryCode: 'MK',
    latitude: 41.5127,
    longitude: 20.9586,
    timezone: 'Europe/Skopje',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Pristina',
    city: 'Pristina',
    country: 'Kosovo',
    countryCode: 'XK',
    latitude: 42.6629,
    longitude: 21.1655,
    timezone: 'Europe/Belgrade',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Prizren',
    city: 'Prizren',
    country: 'Kosovo',
    countryCode: 'XK',
    latitude: 42.2139,
    longitude: 20.7397,
    timezone: 'Europe/Belgrade',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Gjilan',
    city: 'Gjilan',
    country: 'Kosovo',
    countryCode: 'XK',
    latitude: 42.4637,
    longitude: 21.4694,
    timezone: 'Europe/Belgrade',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Peja',
    city: 'Peja',
    country: 'Kosovo',
    countryCode: 'XK',
    latitude: 42.6591,
    longitude: 20.2883,
    timezone: 'Europe/Belgrade',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Tirana',
    city: 'Tirana',
    country: 'Albania',
    countryCode: 'AL',
    latitude: 41.3275,
    longitude: 19.8187,
    timezone: 'Europe/Tirane',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Shkoder',
    city: 'Shkoder',
    country: 'Albania',
    countryCode: 'AL',
    latitude: 42.0683,
    longitude: 19.5126,
    timezone: 'Europe/Tirane',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Elbasan',
    city: 'Elbasan',
    country: 'Albania',
    countryCode: 'AL',
    latitude: 41.1125,
    longitude: 20.0822,
    timezone: 'Europe/Tirane',
    calculationMethod: 3 as CalculationMethod,
  },
  {
    name: 'Istanbul',
    city: 'Istanbul',
    country: 'Turkey',
    countryCode: 'TR',
    latitude: 41.0082,
    longitude: 28.9784,
    timezone: 'Europe/Istanbul',
    calculationMethod: 13 as CalculationMethod,
  },
];

export type PresetCity = (typeof PRESET_CITIES)[number];

export const findNearestPresetCity = (
  latitude: number,
  longitude: number,
  countryCode?: string
): { city: PresetCity; distanceKm: number } | null => {
  const pool = countryCode
    ? PRESET_CITIES.filter((city) => city.countryCode === countryCode.toUpperCase())
    : PRESET_CITIES;

  const candidates = pool.length > 0 ? pool : PRESET_CITIES;

  if (candidates.length === 0) {
    return null;
  }

  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const distanceForCity = (city: PresetCity) => {
    const earthRadiusKm = 6371;
    const dLat = toRadians(city.latitude - latitude);
    const dLon = toRadians(city.longitude - longitude);
    const lat1 = toRadians(latitude);
    const lat2 = toRadians(city.latitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    return earthRadiusKm * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  return candidates.reduce<{ city: PresetCity; distanceKm: number } | null>((nearest, city) => {
    const distanceKm = distanceForCity(city);
    if (!nearest || distanceKm < nearest.distanceKm) {
      return { city, distanceKm };
    }
    return nearest;
  }, null);
};

export const SURAH_META = Array.from({ length: 114 }, (_, index) => ({
  number: index + 1,
  name: `Surah ${index + 1}`,
}));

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

export const getTasbeehPresets = (language: SupportedLanguage) => {
  const localized = {
    subhanallah: {
      translation: { en: 'Glory be to Allah', sq: 'Lavdi i qoftë Allahut', mk: 'Слава му на Аллах', tr: 'Allah her türlü eksiklikten uzaktır', de: 'Gepriesen sei Allah', bs: 'Slavljen neka je Allah' },
      reward: { en: 'Say after every prayer', sq: 'Thuaje pas çdo namazi', mk: 'Кажувај по секој намаз', tr: 'Her namazdan sonra söyle', de: 'Nach jedem Gebet sprechen', bs: 'Uči nakon svakog namaza' },
    },
    alhamdulillah: {
      translation: { en: 'All praise is due to Allah', sq: 'I gjithë falënderimi i takon Allahut', mk: 'Сета благодарност му припаѓа на Аллах', tr: 'Hamd Allah’adır', de: 'Alles Lob gebührt Allah', bs: 'Sva hvala pripada Allahu' },
      reward: { en: 'Say after every prayer', sq: 'Thuaje pas çdo namazi', mk: 'Кажувај po секој намаз', tr: 'Her namazdan sonra söyle', de: 'Nach jedem Gebet sprechen', bs: 'Uči nakon svakog namaza' },
    },
    allahuakbar: {
      translation: { en: 'Allah is the Greatest', sq: 'Allahu është më i Madhi', mk: 'Аллах е Најголем', tr: 'Allah en büyüktür', de: 'Allah ist der Größte', bs: 'Allah je Najveći' },
      reward: { en: 'Say after every prayer', sq: 'Thuaje pas çdo namazi', mk: 'Кажувај по секој намаз', tr: 'Her namazdan sonra söyle', de: 'Nach jedem Gebet sprechen', bs: 'Uči nakon svakog namaza' },
    },
    lailahaillallah: {
      translation: { en: 'There is no god but Allah', sq: 'Nuk ka zot tjetër përveç Allahut', mk: 'Нема друг бог освен Аллах', tr: 'Allah’tan başka ilah yoktur', de: 'Es gibt keinen Gott außer Allah', bs: 'Nema drugog boga osim Allaha' },
      reward: { en: 'Best of remembrance', sq: 'Përmendja më e mirë', mk: 'Најдобар зикр', tr: 'Zikrin en faziletlisi', de: 'Beste Form des Gedenkens', bs: 'Najbolji zikr' },
    },
    astaghfirullah: {
      translation: { en: 'I seek forgiveness from Allah', sq: 'Kërkoj falje nga Allahu', mk: 'Барам прошка од Аллах', tr: 'Allah’tan bağışlanma dilerim', de: 'Ich bitte Allah um Vergebung', bs: 'Tražim oprost od Allaha' },
      reward: { en: 'Seeking forgiveness', sq: 'Kërkim faljeje', mk: 'Барање прошка', tr: 'Bağışlanma isteme', de: 'Bitte um Vergebung', bs: 'Traženje oprosta' },
    },
    salawat: {
      translation: { en: 'O Allah, send blessings upon Muhammad', sq: 'O Allah, dërgo bekime mbi Muhamedin', mk: 'О Аллах, испрати благослови врз Мухамед', tr: 'Allah’ım, Muhammed’e salât eyle', de: 'O Allah, sende Segen auf Muhammad', bs: 'Allahu, spusti blagoslov na Muhammeda' },
      reward: { en: 'Sending blessings on the Prophet ﷺ', sq: 'Dërgim salavatesh mbi Profetin ﷺ', mk: 'Испраќање салават врз Пратеникот ﷺ', tr: 'Peygambere ﷺ salavat getirmek', de: 'Segenswünsche für den Propheten ﷺ', bs: 'Donošenje salavata na Poslanika ﷺ' },
    },
  } as const;

  return TASBEEH_PRESETS.map((preset) => ({
    ...preset,
    translation: localized[preset.id as keyof typeof localized]?.translation[language] ?? preset.translation,
    reward: localized[preset.id as keyof typeof localized]?.reward[language] ?? preset.reward,
  }));
};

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
  adhanSoundEnabled: true,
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
