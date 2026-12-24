/**
 * ImaanRising - Quran Progress Store
 * 
 * Tracks user's Quran reading progress, bookmarks, and hasanat (rewards).
 * Inspired by Quranly's progress tracking system.
 * 
 * Features:
 * - Last read position tracking
 * - Surah/Ayah completion tracking
 * - Hasanat counter (10 rewards per letter)
 * - Reading streaks
 * - Daily goals
 * - Bookmarks with notes
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 1. Sync progress to backend for cross-device access:
 * 
 *    Route::prefix('quran/progress')->group(function () {
 *      Route::get('/', [QuranProgressController::class, 'get']);
 *      Route::post('/', [QuranProgressController::class, 'update']);
 *      Route::post('/bookmark', [QuranProgressController::class, 'addBookmark']);
 *      Route::delete('/bookmark/{id}', [QuranProgressController::class, 'removeBookmark']);
 *    });
 * 
 * 2. Laravel Migration for progress tracking:
 * 
 *    Schema::create('quran_progress', function (Blueprint $table) {
 *      $table->id();
 *      $table->foreignId('user_id');
 *      $table->integer('last_surah')->default(1);
 *      $table->integer('last_ayah')->default(1);
 *      $table->json('completed_surahs')->default('[]');
 *      $table->integer('total_ayahs_read')->default(0);
 *      $table->bigInteger('total_hasanat')->default(0);
 *      $table->integer('current_streak')->default(0);
 *      $table->integer('longest_streak')->default(0);
 *      $table->date('last_streak_date')->nullable();
 *      $table->integer('daily_goal')->default(10);
 *      $table->timestamps();
 *    });
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuranProgress, QuranBookmark } from '@/src/types';
import { STORAGE_KEYS, QURAN_STATS, HASANAT_PER_LETTER } from '@/src/constants';

/**
 * Initial progress state
 */
const INITIAL_PROGRESS: QuranProgress = {
  lastReadSurah: 1,
  lastReadAyah: 1,
  lastReadDate: new Date().toISOString(),
  completedSurahs: [],
  completedAyahs: 0,
  totalAyahs: QURAN_STATS.TOTAL_AYAHS,
  totalHasanat: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastStreakDate: '',
  dailyGoalAyahs: 10,
  todayAyahsRead: 0,
  bookmarks: [],
};

/**
 * Quran progress store interface
 */
interface QuranState {
  progress: QuranProgress;
  isLoading: boolean;
  
  // Reading actions
  updateLastRead: (surahNumber: number, ayahNumber: number) => void;
  markAyahRead: (arabicText: string) => void;
  markSurahComplete: (surahNumber: number) => void;
  
  // Goals and streaks
  setDailyGoal: (ayahs: number) => void;
  checkAndUpdateStreak: () => void;
  
  // Bookmarks
  addBookmark: (surahNumber: number, ayahNumber: number, note?: string, color?: string) => void;
  removeBookmark: (bookmarkId: string) => void;
  updateBookmarkNote: (bookmarkId: string, note: string) => void;
  
  // Stats
  getCompletionPercentage: () => number;
  getTodayProgress: () => number;
  
  // Reset
  resetProgress: () => void;
}

/**
 * Quran progress store with persistence
 */
export const useQuranStore = create<QuranState>()(
  persist(
    (set, get) => ({
      progress: INITIAL_PROGRESS,
      isLoading: false,
      
      /**
       * Update last read position
       * Called when user navigates in Quran reader
       */
      updateLastRead: (surahNumber, ayahNumber) => {
        set((state) => ({
          progress: {
            ...state.progress,
            lastReadSurah: surahNumber,
            lastReadAyah: ayahNumber,
            lastReadDate: new Date().toISOString(),
          },
        }));
      },
      
      /**
       * Mark an ayah as read and calculate hasanat
       * Call this when user scrolls past or listens to an ayah
       */
      markAyahRead: (arabicText) => {
        // Calculate hasanat from Arabic text
        // Remove spaces and diacritics, count only letters
        const lettersOnly = arabicText.replace(/[\s\u064B-\u065F\u0670]/g, '');
        const hasanatEarned = lettersOnly.length * HASANAT_PER_LETTER;
        
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          const lastDate = state.progress.lastReadDate.split('T')[0];
          const isNewDay = today !== lastDate;
          
          return {
            progress: {
              ...state.progress,
              completedAyahs: state.progress.completedAyahs + 1,
              totalHasanat: state.progress.totalHasanat + hasanatEarned,
              todayAyahsRead: isNewDay ? 1 : state.progress.todayAyahsRead + 1,
              lastReadDate: new Date().toISOString(),
            },
          };
        });
        
        // Check and update streak
        get().checkAndUpdateStreak();
      },
      
      /**
       * Mark a surah as completely read
       */
      markSurahComplete: (surahNumber) => {
        set((state) => {
          const completedSurahs = state.progress.completedSurahs.includes(surahNumber)
            ? state.progress.completedSurahs
            : [...state.progress.completedSurahs, surahNumber];
          
          return {
            progress: {
              ...state.progress,
              completedSurahs,
            },
          };
        });
      },
      
      /**
       * Set daily reading goal
       */
      setDailyGoal: (ayahs) => {
        set((state) => ({
          progress: {
            ...state.progress,
            dailyGoalAyahs: ayahs,
          },
        }));
      },
      
      /**
       * Check and update reading streak
       * Streak is maintained by reading at least daily goal
       */
      checkAndUpdateStreak: () => {
        const { progress } = get();
        const today = new Date().toISOString().split('T')[0];
        const lastStreakDate = progress.lastStreakDate;
        
        // If already updated today, skip
        if (lastStreakDate === today) return;
        
        // Check if yesterday was the last streak date
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        set((state) => {
          let newStreak = state.progress.currentStreak;
          
          if (lastStreakDate === yesterdayStr) {
            // Continuing streak
            newStreak += 1;
          } else if (lastStreakDate !== today) {
            // Streak broken, start fresh
            newStreak = 1;
          }
          
          return {
            progress: {
              ...state.progress,
              currentStreak: newStreak,
              longestStreak: Math.max(newStreak, state.progress.longestStreak),
              lastStreakDate: today,
              // Reset today's count if it's a new day
              todayAyahsRead: lastStreakDate === today ? state.progress.todayAyahsRead : 0,
            },
          };
        });
      },
      
      /**
       * Add a bookmark
       */
      addBookmark: (surahNumber, ayahNumber, note, color) => {
        const newBookmark: QuranBookmark = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          surahNumber,
          ayahNumber,
          note,
          color,
          createdAt: new Date().toISOString(),
        };
        
        set((state) => ({
          progress: {
            ...state.progress,
            bookmarks: [...state.progress.bookmarks, newBookmark],
          },
        }));
      },
      
      /**
       * Remove a bookmark
       */
      removeBookmark: (bookmarkId) => {
        set((state) => ({
          progress: {
            ...state.progress,
            bookmarks: state.progress.bookmarks.filter((b) => b.id !== bookmarkId),
          },
        }));
      },
      
      /**
       * Update bookmark note
       */
      updateBookmarkNote: (bookmarkId, note) => {
        set((state) => ({
          progress: {
            ...state.progress,
            bookmarks: state.progress.bookmarks.map((b) =>
              b.id === bookmarkId ? { ...b, note } : b
            ),
          },
        }));
      },
      
      /**
       * Get overall completion percentage
       */
      getCompletionPercentage: () => {
        const { progress } = get();
        return Math.round((progress.completedAyahs / progress.totalAyahs) * 100);
      },
      
      /**
       * Get today's progress towards daily goal
       */
      getTodayProgress: () => {
        const { progress } = get();
        return Math.min(
          Math.round((progress.todayAyahsRead / progress.dailyGoalAyahs) * 100),
          100
        );
      },
      
      /**
       * Reset all progress
       */
      resetProgress: () => {
        set({ progress: INITIAL_PROGRESS });
      },
    }),
    {
      name: STORAGE_KEYS.QURAN_PROGRESS,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ progress: state.progress }),
    }
  )
);

/**
 * Selector hooks for common data access
 */
export const useLastRead = () => useQuranStore((state) => ({
  surah: state.progress.lastReadSurah,
  ayah: state.progress.lastReadAyah,
}));

export const useHasanat = () => useQuranStore((state) => state.progress.totalHasanat);
export const useStreak = () => useQuranStore((state) => state.progress.currentStreak);
export const useBookmarks = () => useQuranStore((state) => state.progress.bookmarks);
export const useTodayProgress = () => useQuranStore((state) => ({
  read: state.progress.todayAyahsRead,
  goal: state.progress.dailyGoalAyahs,
}));
