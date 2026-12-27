import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/src/constants/storage';
import {
  completePrayerDays,
  isPrayerDayComplete,
  pausedDays,
  PRAYER_KEYS,
  streakOf,
  togglePrayer,
  type Pause,
  type PrayerGoals,
  type PrayerKey,
  type PrayerLog,
} from '@/src/lib/core';

interface PrayerData {
  log: PrayerLog;
  /** Prayers the streak watches. All five stay obligatory; this only lets someone build up. */
  focus: PrayerKey[];
  goals: PrayerGoals;
  /** Only for menstruation and postnatal bleeding. Stays on the phone. */
  pauses: Pause[];
}

interface PrayerState extends PrayerData {
  /** `prayerDay` is the current day of prayer, which lasts until Fajr. */
  toggle: (dateKey: string, prayer: PrayerKey, prayerDay: string) => void;
  /** Like toggle, but never unmarks. */
  markPrayed: (dateKey: string, prayer: PrayerKey, prayerDay: string) => void;
  setFocus: (focus: PrayerKey[], prayerDay: string) => void;
  startPause: (today: string) => void;
  endPause: (today: string) => void;
  reset: () => void;
}

const INITIAL: PrayerData = { log: {}, focus: [...PRAYER_KEYS], goals: {}, pauses: [] };

export const usePrayerStore = create<PrayerState>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      toggle: (dateKey, prayer, prayerDay) =>
        set((state) => ({
          log: togglePrayer(state.log, dateKey, prayer, prayerDay),
          goals: state.goals[dateKey] || dateKey > prayerDay ? state.goals : { ...state.goals, [dateKey]: state.focus },
        })),
      markPrayed: (dateKey, prayer, prayerDay) => {
        if (!get().log[dateKey]?.[prayer]) get().toggle(dateKey, prayer, prayerDay);
      },
      setFocus: (chosen, prayerDay) =>
        set((state) => {
          const focus = PRAYER_KEYS.filter((key) => chosen.includes(key));
          if (focus.length === 0) return state;
          const done = Boolean(state.log[prayerDay]) && isPrayerDayComplete(state.log, prayerDay, state.goals);
          return { focus, goals: done ? state.goals : { ...state.goals, [prayerDay]: focus } };
        }),
      startPause: (today) =>
        set((state) =>
          state.pauses.some((pause) => !pause.to) ? state : { pauses: [...state.pauses, { from: today, to: null }] }
        ),
      endPause: (today) =>
        set((state) => ({ pauses: state.pauses.map((pause) => (pause.to ? pause : { ...pause, to: today })) })),
      reset: () => set(INITIAL),
    }),
    {
      name: STORAGE_KEYS.PRAYER_TRACKER,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (stored, version) => {
        if (version >= 1) return stored as PrayerState;
        const old = (stored ?? {}) as { prayerHistory?: Record<string, Partial<Record<PrayerKey, boolean>>> };
        const log: PrayerLog = {};
        for (const [day, prayers] of Object.entries(old.prayerHistory ?? {})) {
          log[day] = {};
          for (const key of PRAYER_KEYS) if (prayers?.[key]) log[day][key] = 'prayed';
        }
        return { ...INITIAL, log } as PrayerState;
      },
      partialize: ({ log, focus, goals, pauses }) => ({ log, focus, goals, pauses }) as PrayerState,
    }
  )
);

export const prayerStreak = ({ log, goals, pauses }: PrayerData, prayerDay: string) =>
  streakOf(completePrayerDays(log, goals), prayerDay, pausedDays(pauses, prayerDay));
export const isPrayerPaused = ({ pauses }: Pick<PrayerData, 'pauses'>) => pauses.some((pause) => !pause.to);
