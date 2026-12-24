/**
 * ImaanRising - Prayer Times & Tracking Store
 * 
 * Manages prayer times data and daily prayer tracking.
 * 
 * Features:
 * - Cache today's prayer times
 * - Track prayer completion
 * - Maintain prayer streaks
 * - Store Qibla direction
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 1. Sync prayer tracking to backend:
 * 
 *    Route::prefix('prayer')->group(function () {
 *      Route::get('/history', [PrayerTrackingController::class, 'history']);
 *      Route::post('/track', [PrayerTrackingController::class, 'track']);
 *      Route::get('/stats', [PrayerTrackingController::class, 'stats']);
 *    });
 * 
 * 2. Laravel migration for tracking:
 * 
 *    Schema::create('prayer_tracking', function (Blueprint $table) {
 *      $table->id();
 *      $table->foreignId('user_id');
 *      $table->date('date');
 *      $table->boolean('fajr')->default(false);
 *      $table->boolean('dhuhr')->default(false);
 *      $table->boolean('asr')->default(false);
 *      $table->boolean('maghrib')->default(false);
 *      $table->boolean('isha')->default(false);
 *      $table->timestamps();
 *      
 *      $table->unique(['user_id', 'date']);
 *    });
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PrayerTimes, PrayerTracker, QiblaDirection } from '@/src/types';
import { STORAGE_KEYS } from '@/src/constants';

/**
 * Prayer names constant
 */
export const PRAYER_NAMES = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYER_NAMES)[number];

/**
 * Prayer store state interface
 */
interface PrayerState {
  // Cached prayer times
  todayPrayerTimes: PrayerTimes | null;
  qiblaDirection: QiblaDirection | null;
  
  // Prayer tracking
  todayTracker: PrayerTracker | null;
  prayerStreak: number;
  longestPrayerStreak: number;
  
  // History (last 30 days for stats)
  trackingHistory: PrayerTracker[];
  
  // Actions
  setPrayerTimes: (times: PrayerTimes) => void;
  setQiblaDirection: (qibla: QiblaDirection) => void;
  markPrayerComplete: (prayer: PrayerName) => void;
  markPrayerIncomplete: (prayer: PrayerName) => void;
  initializeTodayTracker: () => void;
  
  // Stats
  getWeeklyStats: () => { day: string; completed: number }[];
  getTodayCompletedCount: () => number;
  getPrayerCompletionRate: () => number;
}

/**
 * Get today's date string
 */
const getTodayString = () => new Date().toISOString().split('T')[0];

/**
 * Create empty tracker for a date
 */
const createEmptyTracker = (date: string): PrayerTracker => ({
  date,
  prayers: {
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
  },
  allPrayersCompleted: false,
});

/**
 * Prayer times and tracking store
 */
export const usePrayerStore = create<PrayerState>()(
  persist(
    (set, get) => ({
      todayPrayerTimes: null,
      qiblaDirection: null,
      todayTracker: null,
      prayerStreak: 0,
      longestPrayerStreak: 0,
      trackingHistory: [],
      
      /**
       * Set today's prayer times (from API)
       */
      setPrayerTimes: (times) => {
        set({ todayPrayerTimes: times });
      },
      
      /**
       * Set Qibla direction (from API or calculation)
       */
      setQiblaDirection: (qibla) => {
        set({ qiblaDirection: qibla });
      },
      
      /**
       * Initialize today's tracker
       * Call this on app start and when day changes
       */
      initializeTodayTracker: () => {
        const today = getTodayString();
        const { todayTracker, trackingHistory } = get();
        
        // If tracker is for today, keep it
        if (todayTracker?.date === today) return;
        
        // Archive yesterday's tracker if exists
        let newHistory = [...trackingHistory];
        if (todayTracker && todayTracker.date !== today) {
          newHistory = [todayTracker, ...newHistory].slice(0, 30); // Keep 30 days
        }
        
        // Check if we have a tracker for today in history (edge case)
        const existingToday = newHistory.find((t) => t.date === today);
        
        set({
          todayTracker: existingToday || createEmptyTracker(today),
          trackingHistory: newHistory.filter((t) => t.date !== today),
        });
      },
      
      /**
       * Mark a prayer as completed
       */
      markPrayerComplete: (prayer) => {
        const { todayTracker } = get();
        if (!todayTracker) {
          get().initializeTodayTracker();
        }
        
        set((state) => {
          if (!state.todayTracker) return state;
          
          const updatedPrayers = {
            ...state.todayTracker.prayers,
            [prayer]: true,
          };
          
          // Check if all prayers completed
          const allComplete = PRAYER_NAMES.every((p) => updatedPrayers[p]);
          
          // Update streak if all prayers completed
          let newStreak = state.prayerStreak;
          if (allComplete && !state.todayTracker.allPrayersCompleted) {
            newStreak += 1;
          }
          
          return {
            todayTracker: {
              ...state.todayTracker,
              prayers: updatedPrayers,
              allPrayersCompleted: allComplete,
            },
            prayerStreak: newStreak,
            longestPrayerStreak: Math.max(newStreak, state.longestPrayerStreak),
          };
        });
      },
      
      /**
       * Mark a prayer as incomplete (undo)
       */
      markPrayerIncomplete: (prayer) => {
        set((state) => {
          if (!state.todayTracker) return state;
          
          const wasAllComplete = state.todayTracker.allPrayersCompleted;
          
          const updatedPrayers = {
            ...state.todayTracker.prayers,
            [prayer]: false,
          };
          
          // Update streak if was all complete
          let newStreak = state.prayerStreak;
          if (wasAllComplete) {
            newStreak = Math.max(0, newStreak - 1);
          }
          
          return {
            todayTracker: {
              ...state.todayTracker,
              prayers: updatedPrayers,
              allPrayersCompleted: false,
            },
            prayerStreak: newStreak,
          };
        });
      },
      
      /**
       * Get weekly stats for chart display
       */
      getWeeklyStats: () => {
        const { todayTracker, trackingHistory } = get();
        const stats: { day: string; completed: number }[] = [];
        
        // Combine today with history
        const allTrackers = todayTracker 
          ? [todayTracker, ...trackingHistory]
          : trackingHistory;
        
        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const dayName = date.toLocaleDateString('en', { weekday: 'short' });
          
          const tracker = allTrackers.find((t) => t.date === dateStr);
          const completed = tracker 
            ? PRAYER_NAMES.filter((p) => tracker.prayers[p]).length
            : 0;
          
          stats.push({ day: dayName, completed });
        }
        
        return stats;
      },
      
      /**
       * Get count of completed prayers today
       */
      getTodayCompletedCount: () => {
        const { todayTracker } = get();
        if (!todayTracker) return 0;
        
        return PRAYER_NAMES.filter((p) => todayTracker.prayers[p]).length;
      },
      
      /**
       * Get prayer completion rate (last 30 days)
       */
      getPrayerCompletionRate: () => {
        const { todayTracker, trackingHistory } = get();
        const allTrackers = todayTracker 
          ? [todayTracker, ...trackingHistory]
          : trackingHistory;
        
        if (allTrackers.length === 0) return 0;
        
        let totalPrayers = 0;
        let completedPrayers = 0;
        
        allTrackers.forEach((tracker) => {
          PRAYER_NAMES.forEach((prayer) => {
            totalPrayers++;
            if (tracker.prayers[prayer]) {
              completedPrayers++;
            }
          });
        });
        
        return Math.round((completedPrayers / totalPrayers) * 100);
      },
    }),
    {
      name: STORAGE_KEYS.PRAYER_TRACKER,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        todayTracker: state.todayTracker,
        trackingHistory: state.trackingHistory,
        prayerStreak: state.prayerStreak,
        longestPrayerStreak: state.longestPrayerStreak,
      }),
    }
  )
);

/**
 * Selector hooks
 */
export const useTodayPrayerTimes = () => usePrayerStore((state) => state.todayPrayerTimes);
export const useQibla = () => usePrayerStore((state) => state.qiblaDirection);
export const usePrayerStreak = () => usePrayerStore((state) => state.prayerStreak);
export const useTodayPrayers = () => usePrayerStore((state) => state.todayTracker?.prayers);
