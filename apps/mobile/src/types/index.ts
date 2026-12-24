/**
 * ImaanRising - Type Definitions
 * 
 * This file contains all TypeScript interfaces and types used throughout the app.
 * Keeping types centralized makes it easier to maintain and update the data structures.
 * 
 * TODO for Laravel Backend Integration:
 * - Ensure your Laravel API responses match these interfaces
 * - You can use Laravel API Resources to shape the JSON output
 * - Consider using TypeScript code generation from Laravel if needed
 */

// ============================================
// USER & SETTINGS TYPES
// ============================================

/**
 * Supported languages in the app
 * Add new languages here when expanding
 */
export type SupportedLanguage = 'en' | 'sq' | 'mk' | 'tr' | 'de' | 'bs';

/**
 * Language configuration for display
 */
export interface LanguageOption {
  code: SupportedLanguage;
  name: string;           // Native name (e.g., "Shqip" for Albanian)
  englishName: string;    // English name for reference
  rtl: boolean;           // Right-to-left support
  flag: string;           // Flag emoji or icon reference
}

/**
 * Gender selection for personalized experience
 * Used for avatar/guide customization and content filtering
 */
export type Gender = 'male' | 'female';

/**
 * User preferences stored locally
 */
export interface UserSettings {
  // Onboarding status
  hasCompletedOnboarding: boolean;
  
  // Personalization
  gender: Gender | null;
  language: SupportedLanguage;
  
  // Location for prayer times
  location: UserLocation | null;
  
  // Prayer time settings
  prayerCalculationMethod: CalculationMethod;
  prayerNotificationsEnabled: boolean;
  notificationMinutesBefore: number;
  adhanSoundEnabled?: boolean;
  
  // Quran settings
  quranTranslation: string;       // Translation edition ID
  quranReciter: string;           // Reciter ID for audio
  quranFontSize: 'sm' | 'md' | 'lg' | 'xl';
  showTransliteration: boolean;
  
  // Theme
  theme: 'light' | 'dark' | 'system';
}

/**
 * User location for prayer times calculation
 */
export interface UserLocation {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  countryCode: string;
  timezone: string;
  calculationMethod?: CalculationMethod;
}

// ============================================
// QURAN TYPES
// ============================================

/**
 * Represents a single Surah (chapter) of the Quran
 */
export interface Surah {
  number: number;                 // 1-114
  name: string;                   // Arabic name
  englishName: string;            // English transliteration
  englishNameTranslation: string; // English meaning
  numberOfAyahs: number;          // Number of verses
  revelationType: 'Meccan' | 'Medinan';
}

/**
 * Represents a single Ayah (verse)
 */
export interface Ayah {
  number: number;           // Ayah number within Surah
  numberInSurah?: number;   // Explicit in-surah ayah number for UI compatibility
  numberInQuran: number;    // Global ayah number (1-6236)
  text: string;             // Arabic text
  translation?: string;     // Translated text
  transliteration?: string; // Phonetic transliteration
  audio?: string;           // Audio URL
  juz: number;              // Juz number (1-30)
  manzil: number;           // Manzil number (1-7)
  page: number;             // Page in standard Mushaf
  hizbQuarter: number;      // Hizb quarter (1-240)
  sajdah: boolean | 'recommended' | 'obligatory'; // Prostration verse
}

/**
 * Complete Surah data with all ayahs
 */
export interface SurahData extends Surah {
  ayahs: Ayah[];
}

/**
 * Quran reading progress
 * Inspired by Quranly's progress tracking
 */
export interface QuranProgress {
  // Last read position
  lastReadSurah: number;
  lastReadAyah: number;
  lastReadDate: string;
  
  // Completion tracking
  completedSurahs: number[];      // Array of completed surah numbers
  completedAyahs: number;         // Total ayahs read
  totalAyahs: number;             // 6236
  
  // Hasanat (rewards) counter - 10 hasanat per letter read
  totalHasanat: number;
  
  // Streak tracking
  currentStreak: number;          // Days in a row
  longestStreak: number;
  lastStreakDate: string;
  
  // Daily goal
  dailyGoalAyahs: number;
  todayAyahsRead: number;
  
  // Bookmarks
  bookmarks: QuranBookmark[];
}

/**
 * Bookmark for Quran verses
 */
export interface QuranBookmark {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  note?: string;
  createdAt: string;
  color?: string;
}

/**
 * Available Quran translations
 */
export interface QuranTranslation {
  identifier: string;        // API identifier
  language: SupportedLanguage;
  name: string;
  englishName: string;
  type: 'translation' | 'transliteration';
}

/**
 * Available Quran reciters
 */
export interface QuranReciter {
  identifier: string;
  name: string;
  englishName: string;
  style?: string;            // e.g., "Murattal", "Mujawwad"
}

// ============================================
// PRAYER TIMES TYPES
// ============================================

/**
 * Calculation methods for prayer times
 * Different Islamic organizations use different calculation methods
 * 
 * For Balkan region (Kosovo, Albania, Macedonia):
 * - Use method 3 (Muslim World League) or custom angles
 * 
 * For Turkey:
 * - Use method 13 (Diyanet İşleri Başkanlığı)
 * 
 * For Germany/Switzerland:
 * - Use method 3 (MWL) or method 5 (Egyptian)
 */
export type CalculationMethod = 
  | 0   // Shia Ithna-Ashari
  | 1   // University of Islamic Sciences, Karachi
  | 2   // Islamic Society of North America
  | 3   // Muslim World League (recommended for Europe/Balkans)
  | 4   // Umm Al-Qura University, Makkah
  | 5   // Egyptian General Authority of Survey
  | 7   // Institute of Geophysics, University of Tehran
  | 8   // Gulf Region
  | 9   // Kuwait
  | 10  // Qatar
  | 11  // Majlis Ugama Islam Singapura
  | 12  // Union Organization Islamic de France
  | 13  // Diyanet İşleri Başkanlığı (Turkey)
  | 14  // Spiritual Administration of Muslims of Russia
  | 15  // Moonsighting Committee Worldwide
  | 99; // Custom angles

/**
 * Daily prayer times
 */
export interface PrayerTimes {
  fajr: string;       // Dawn prayer
  sunrise: string;    // Sunrise (not a prayer, but useful)
  dhuhr: string;      // Noon prayer
  asr: string;        // Afternoon prayer
  maghrib: string;    // Sunset prayer
  isha: string;       // Night prayer
  
  // Additional times
  imsak?: string;     // Time to stop eating (Ramadan)
  midnight?: string;  // Islamic midnight
  
  // Metadata
  date: string;       // Gregorian date
  hijriDate: HijriDate;
}

/**
 * Hijri (Islamic) calendar date
 */
export interface HijriDate {
  day: number;
  month: HijriMonth;
  year: number;
  designation: string;
  holidays?: string[];  // Islamic holidays on this date
}

/**
 * Hijri months
 */
export interface HijriMonth {
  number: number;     // 1-12
  en: string;         // English name
  ar: string;         // Arabic name
}

/**
 * Prayer tracking for daily prayers
 */
export interface PrayerTracker {
  date: string;
  prayers: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  // Track streak
  allPrayersCompleted: boolean;
}

export type PrayerName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export type PrayerTime = PrayerTimes;

// ============================================
// HADITH TYPES
// ============================================

/**
 * Hadith collections supported
 * Starting with only 100% authentic (Sahih) collections
 */
export type HadithCollection = 'bukhari' | 'muslim' | 'encyclopedia';

/**
 * Single hadith entry
 */
export interface Hadith {
  id: number;
  collection: HadithCollection;
  bookNumber: number;
  bookName: string;
  hadithNumber: number;
  arabic: string;
  text: string;          // Translated text
  title?: string;
  titleArabic?: string;
  explanation?: string;
  explanationArabic?: string;
  benefits?: string;
  benefitsArabic?: string;
  narrator?: string;     // Chain of narration summary
  grade?: string;        // Authenticity grade
  reference: string;     // Full reference
  externalLink?: string;
  datasetLocale?: SupportedLanguage;
}

/**
 * Hadith book/chapter within a collection
 */
export interface HadithBook {
  number: number;
  name: string;
  englishName: string;
  hadithCount: number;
}

export interface HadithCollectionSummary {
  slug: HadithCollection;
  name: string;
  arabicName: string;
  author: string;
  hadithCount: number;
  description: string;
  datasetKind: 'canonical_collection' | 'curated_standalone';
  datasetLocale?: SupportedLanguage;
}

// ============================================
// DHIKR & DUAS TYPES
// ============================================

/**
 * Tasbeeh counter entry
 */
export interface TasbeehEntry {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  count: number;
  targetCount: number;    // Common counts: 33, 99, 100
  reward?: string;        // Hadith about reward
  category: 'afterPrayer' | 'morning' | 'evening' | 'general';
}

/**
 * Daily dua entry
 */
export interface Dua {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  occasion: string;       // When to recite
  source?: string;        // Quran/Hadith reference
  audioUrl?: string;
}

/**
 * 99 Names of Allah
 */
export interface AsmaUlHusna {
  number: number;         // 1-99
  arabic: string;
  transliteration: string;
  meaning: string;
  explanation?: string;
  audioUrl?: string;
}

// ============================================
// QIBLA TYPES
// ============================================

/**
 * Qibla direction data
 */
export interface QiblaDirection {
  direction: number;      // Degrees from North
  distance: number;       // Distance to Kaaba in km
  latitude: number;
  longitude: number;
}

// ============================================
// API RESPONSE TYPES
// ============================================

/**
 * Generic API response wrapper
 * TODO: Match this with your Laravel API response format
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  code?: number;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

/**
 * Paginated API response
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}
