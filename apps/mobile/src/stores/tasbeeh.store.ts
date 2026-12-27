import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, streakOf, zonedNow } from '@/src/lib/core';
import { STORAGE_KEYS } from '@/src/constants/storage';

export interface TasbeehSession {
  id: string;
  dhikrId: string;
  count: number;
  at: string;
}
interface TasbeehData {
  dhikrId: string;
  /** Survives closing the app in the middle of a count. */
  count: number;
  days: Record<string, number>;
  total: number;
  sessions: TasbeehSession[];
}
interface TasbeehState extends TasbeehData {
  choose: (dhikrId: string) => void;
  tap: () => void;
  clear: () => void;
  finish: () => void;
  reset: () => void;
}

const INITIAL: TasbeehData = { dhikrId: 'subhanallah', count: 0, days: {}, total: 0, sessions: [] };
const save = (state: TasbeehData): Partial<TasbeehData> => {
  if (state.count === 0) return {};
  const now = new Date();
  const today = zonedNow(now).dateKey;
  return {
    count: 0,
    total: state.total + state.count,
    days: { ...state.days, [today]: (state.days[today] ?? 0) + state.count },
    sessions: [{ id: `${now.getTime()}`, dhikrId: state.dhikrId, count: state.count, at: now.toISOString() }, ...state.sessions].slice(0, 200),
  };
};

export const useTasbeehStore = create<TasbeehState>()(
  persist(
    (set) => ({
      ...INITIAL,
      // Switching keeps what was already counted.
      choose: (dhikrId) => set((state) => ({ ...save(state), dhikrId })),
      tap: () => set((state) => ({ count: state.count + 1 })),
      clear: () => set({ count: 0 }),
      finish: () => set((state) => save(state)),
      reset: () => set(INITIAL),
    }),
    {
      name: STORAGE_KEYS.TASBEEH,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (stored, version) => {
        if (version >= 1) return stored as TasbeehState;
        const old = (stored ?? {}) as {
          sessions?: { id: string; dhikrId: string; count: number; completedAt: string }[];
          stats?: { totalCounts?: number };
        };
        const sessions = (old.sessions ?? []).map(({ id, dhikrId, count, completedAt }) => ({ id, dhikrId, count, at: completedAt }));
        const days: Record<string, number> = {};
        for (const session of sessions) {
          const day = zonedNow(new Date(session.at)).dateKey;
          days[day] = (days[day] ?? 0) + session.count;
        }
        return { ...INITIAL, sessions, days, total: old.stats?.totalCounts ?? 0 } as TasbeehState;
      },
      partialize: ({ dhikrId, count, days, total, sessions }) => ({ dhikrId, count, days, total, sessions }) as TasbeehState,
    }
  )
);

export const tasbeehStreak = (days: Record<string, number>, today: string) => streakOf(Object.keys(days), today).current;
export const lastSevenDays = (days: Record<string, number>, today: string) =>
  [6, 5, 4, 3, 2, 1, 0].map((back) => ({ dateKey: addDays(today, -back), count: days[addDays(today, -back)] ?? 0 }));
