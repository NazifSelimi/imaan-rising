/**
 * ImaanRising - Stores Index
 * 
 * Central export point for all Zustand stores.
 * 
 * Usage:
 * import { useUserStore, useQuranStore, usePrayerStore } from '@/src/stores';
 */

// User settings store
export { 
  useUserStore,
  useGender,
  useLanguage,
  useLocation,
  usePrayerMethod,
  useTheme,
  useHasCompletedOnboarding,
} from './user.store';

// Quran progress store
export {
  useQuranStore,
  useLastRead,
  useHasanat,
  useStreak,
  useBookmarks,
  useTodayProgress,
} from './quran.store';

// Prayer times and tracking store
export {
  usePrayerStore,
  useTodayPrayerTimes,
  useQibla,
  usePrayerStreak,
  useTodayPrayers,
  PRAYER_NAMES,
  type PrayerName,
} from './prayer.store';

// Hadith store
export { useHadithStore } from './hadith.store';

// Tasbeeh/Dhikr store
export { useTasbeehStore } from './tasbeeh.store';
