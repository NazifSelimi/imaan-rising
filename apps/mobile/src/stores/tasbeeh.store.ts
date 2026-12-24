/**
 * ImaanRising - Tasbeeh Store
 * 
 * Zustand store for managing Tasbeeh/Dhikr counter state.
 * Tracks counts, sessions, and statistics.
 */

import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TASBEEH_PRESETS } from '@/src/constants';

// ============================================
// Types
// ============================================

interface TasbeehSession {
  id: string;
  dhikrId: string;
  arabic: string;
  transliteration: string;
  count: number;
  targetCount: number;
  completedAt: string;
  duration: number; // seconds
}

interface TasbeehStats {
  totalCounts: number;
  totalSessions: number;
  longestStreak: number;
  currentStreak: number;
  lastSessionDate: string | null;
  favoritesDhikr: Record<string, number>; // dhikrId -> total count
}

interface TasbeehState {
  // Current session
  currentDhikrId: string | null;
  currentCount: number;
  targetCount: number;
  sessionStartTime: number | null;
  
  // History
  sessions: TasbeehSession[];
  
  // Statistics
  stats: TasbeehStats;
  
  // Custom dhikrs
  customDhikrs: Array<{
    id: string;
    arabic: string;
    transliteration: string;
    translation: string;
    targetCount: number;
    category: 'custom';
  }>;
  
  // Actions
  startSession: (dhikrId: string, targetCount: number) => void;
  incrementCount: () => void;
  resetCount: () => void;
  completeSession: () => void;
  setTargetCount: (count: number) => void;
  
  // Custom dhikr
  addCustomDhikr: (dhikr: { arabic: string; transliteration: string; translation: string; targetCount: number }) => void;
  removeCustomDhikr: (id: string) => void;
  
  // Stats
  getTodayCount: () => number;
  getWeeklyStats: () => { day: string; count: number }[];
}

// ============================================
// Helper Functions
// ============================================

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const isSameDay = (date1: string, date2: string) => {
  return date1.split('T')[0] === date2.split('T')[0];
};

const isConsecutiveDay = (date1: string, date2: string) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
};

// ============================================
// Store
// ============================================

export const useTasbeehStore = create<TasbeehState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentDhikrId: null,
      currentCount: 0,
      targetCount: 33,
      sessionStartTime: null,
      sessions: [],
      stats: {
        totalCounts: 0,
        totalSessions: 0,
        longestStreak: 0,
        currentStreak: 0,
        lastSessionDate: null,
        favoritesDhikr: {},
      },
      customDhikrs: [],

      // Start a new counting session
      startSession: (dhikrId: string, targetCount: number) => {
        const preset = TASBEEH_PRESETS.find((p) => p.id === dhikrId);
        const custom = get().customDhikrs.find((c) => c.id === dhikrId);
        
        if (!preset && !custom) {
          console.error('[ImaanRising] Invalid dhikr ID:', dhikrId);
          return;
        }
        
        set({
          currentDhikrId: dhikrId,
          currentCount: 0,
          targetCount,
          sessionStartTime: Date.now(),
        });
      },

      // Increment the count by 1
      incrementCount: () => {
        const { currentCount, targetCount } = get();
        const newCount = currentCount + 1;
        
        set({ currentCount: newCount });
        
        // Auto-complete if target reached (optional)
        // if (newCount >= targetCount) {
        //   get().completeSession();
        // }
      },

      // Reset current count to 0
      resetCount: () => {
        set({ currentCount: 0 });
      },

      // Complete and save the session
      completeSession: () => {
        const { currentDhikrId, currentCount, targetCount, sessionStartTime, sessions, stats } = get();
        
        if (!currentDhikrId || currentCount === 0) {
          set({
            currentDhikrId: null,
            currentCount: 0,
            sessionStartTime: null,
          });
          return;
        }
        
        const preset = TASBEEH_PRESETS.find((p) => p.id === currentDhikrId);
        const custom = get().customDhikrs.find((c) => c.id === currentDhikrId);
        const dhikr = preset || custom;
        
        if (!dhikr) return;
        
        const now = new Date().toISOString();
        const duration = sessionStartTime ? Math.floor((Date.now() - sessionStartTime) / 1000) : 0;
        
        // Create session record
        const newSession: TasbeehSession = {
          id: generateId(),
          dhikrId: currentDhikrId,
          arabic: dhikr.arabic,
          transliteration: dhikr.transliteration,
          count: currentCount,
          targetCount,
          completedAt: now,
          duration,
        };
        
        // Update streak
        let { currentStreak, longestStreak, lastSessionDate } = stats;
        
        if (lastSessionDate) {
          if (isConsecutiveDay(lastSessionDate, now)) {
            currentStreak += 1;
          } else if (!isSameDay(lastSessionDate, now)) {
            currentStreak = 1;
          }
        } else {
          currentStreak = 1;
        }
        
        longestStreak = Math.max(longestStreak, currentStreak);
        
        // Update favorites tracking
        const favoritesDhikr = { ...stats.favoritesDhikr };
        favoritesDhikr[currentDhikrId] = (favoritesDhikr[currentDhikrId] || 0) + currentCount;
        
        // Update state
        set({
          currentDhikrId: null,
          currentCount: 0,
          sessionStartTime: null,
          sessions: [newSession, ...sessions].slice(0, 100), // Keep last 100 sessions
          stats: {
            totalCounts: stats.totalCounts + currentCount,
            totalSessions: stats.totalSessions + 1,
            longestStreak,
            currentStreak,
            lastSessionDate: now,
            favoritesDhikr,
          },
        });
      },

      // Update target count
      setTargetCount: (count: number) => {
        set({ targetCount: count });
      },

      // Add custom dhikr
      addCustomDhikr: (dhikr) => {
        const { customDhikrs } = get();
        const newDhikr = {
          id: generateId(),
          ...dhikr,
          category: 'custom' as const,
        };
        set({ customDhikrs: [...customDhikrs, newDhikr] });
      },

      // Remove custom dhikr
      removeCustomDhikr: (id: string) => {
        const { customDhikrs } = get();
        set({ customDhikrs: customDhikrs.filter((d) => d.id !== id) });
      },

      // Get today's total count
      getTodayCount: () => {
        const { sessions } = get();
        const today = new Date().toISOString().split('T')[0];
        
        return sessions
          .filter((s) => s.completedAt.split('T')[0] === today)
          .reduce((sum, s) => sum + s.count, 0);
      },

      // Get weekly statistics
      getWeeklyStats: () => {
        const { sessions } = get();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const weekData: Record<string, number> = {};
        
        // Initialize last 7 days
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dayKey = date.toISOString().split('T')[0];
          weekData[dayKey] = 0;
        }
        
        // Sum up counts for each day
        sessions.forEach((session) => {
          const dayKey = session.completedAt.split('T')[0];
          if (weekData[dayKey] !== undefined) {
            weekData[dayKey] += session.count;
          }
        });
        
        // Convert to array with day names
        return Object.entries(weekData).map(([date, count]) => ({
          day: days[new Date(date).getDay()],
          count,
        }));
      },
    }),
    {
      name: '@imaanrising/tasbeeh_store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        sessions: state.sessions,
        stats: state.stats,
        customDhikrs: state.customDhikrs,
      }),
    }
  )
);
