import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PrayerTimes } from '@/src/types';
import { STORAGE_KEYS } from '@/src/constants';

export type PrayerName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export const PRAYER_NAMES: PrayerName[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export interface PrayerTracking {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
}

type PrayerHistory = Record<string, PrayerTracking>;

interface PrayerState {
  todayPrayers: PrayerTimes | null;
  nextPrayer: PrayerName | null;
  currentPrayer: PrayerName | null;
  prayerTracking: PrayerTracking;
  prayerHistory: PrayerHistory;
  trackingDate: string;
  lastCompletedDate: string | null;
  streak: number;
  setTodayPrayers: (times: PrayerTimes) => void;
  setNextPrayer: (prayer: PrayerName | null) => void;
  setCurrentPrayer: (prayer: PrayerName | null) => void;
  togglePrayerComplete: (prayer: PrayerName) => void;
  getTodayStats: () => PrayerTracking;
  getPrayerStatsForDate: (date: string) => PrayerTracking;
}

const INITIAL_TRACKING: PrayerTracking = {
  fajr: false,
  dhuhr: false,
  asr: false,
  maghrib: false,
  isha: false,
};

const cloneTracking = (tracking?: Partial<PrayerTracking> | null): PrayerTracking => ({
  ...INITIAL_TRACKING,
  ...(tracking ?? {}),
});

const formatLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const getTodayTrackingDate = () => formatLocalDate(new Date());

const getYesterdayTrackingDate = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatLocalDate(yesterday);
};

const prayerNameToTrackingKey = (prayer: PrayerName): keyof PrayerTracking | null => {
  switch (prayer) {
    case 'Fajr':
      return 'fajr';
    case 'Dhuhr':
      return 'dhuhr';
    case 'Asr':
      return 'asr';
    case 'Maghrib':
      return 'maghrib';
    case 'Isha':
      return 'isha';
    case 'Sunrise':
      return null;
  }
};

export const usePrayerStore = create<PrayerState>()(
  persist(
    (set, get) => ({
      todayPrayers: null,
      nextPrayer: null,
      currentPrayer: null,
      prayerTracking: INITIAL_TRACKING,
      prayerHistory: {},
      trackingDate: getTodayTrackingDate(),
      lastCompletedDate: null,
      streak: 0,
      setTodayPrayers: (times) => set({ todayPrayers: times }),
      setNextPrayer: (prayer) => set({ nextPrayer: prayer }),
      setCurrentPrayer: (prayer) => set({ currentPrayer: prayer }),
      togglePrayerComplete: (prayer) => {
        const key = prayerNameToTrackingKey(prayer);
        if (!key) {
          return;
        }

        set((state) => {
          const today = getTodayTrackingDate();
          const currentTracking =
            state.trackingDate === today
              ? state.prayerTracking
              : cloneTracking(state.prayerHistory[today]);

          const nextTracking = {
            ...currentTracking,
            [key]: !currentTracking[key],
          };

          const previouslyCompleted = Object.values(currentTracking).filter(Boolean).length;
          const completedCount = Object.values(nextTracking).filter(Boolean).length;
          const completedAllToday = previouslyCompleted < 5 && completedCount === 5;

          let nextStreak = state.streak;
          let nextLastCompletedDate = state.lastCompletedDate;

          if (completedAllToday) {
            nextStreak =
              state.lastCompletedDate === getYesterdayTrackingDate()
                ? state.streak + 1
                : 1;
            nextLastCompletedDate = today;
          }

          return {
            trackingDate: today,
            prayerTracking: nextTracking,
            prayerHistory: {
              ...state.prayerHistory,
              [today]: nextTracking,
            },
            streak: nextStreak,
            lastCompletedDate: nextLastCompletedDate,
          };
        });
      },
      getTodayStats: () => {
        const state = get();
        const today = getTodayTrackingDate();

        if (state.trackingDate === today) {
          return state.prayerTracking;
        }

        const todayTracking = cloneTracking(state.prayerHistory[today]);

        set({
          prayerTracking: todayTracking,
          trackingDate: today,
        });

        return todayTracking;
      },
      getPrayerStatsForDate: (date) => {
        const state = get();
        const today = getTodayTrackingDate();

        if (date === today) {
          return state.trackingDate === today
            ? state.prayerTracking
            : cloneTracking(state.prayerHistory[date]);
        }

        return cloneTracking(state.prayerHistory[date]);
      },
    }),
    {
      name: STORAGE_KEYS.PRAYER_TRACKER,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const useTodayPrayerTimes = () => usePrayerStore((state) => state.todayPrayers);
export const useQibla = () => null;
export const usePrayerStreak = () => usePrayerStore((state) => state.streak);
export const useTodayPrayers = () => usePrayerStore((state) => state.prayerTracking);
