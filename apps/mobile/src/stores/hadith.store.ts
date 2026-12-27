import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Hadith } from '@/src/types';
import { STORAGE_KEYS } from '@/src/constants/storage';

interface HadithData {
  favorites: Hadith[];
  history: { at: string; hadith: Hadith }[];
  /** Last good answers of the small lists and the daily hadith, so they open offline. */
  saved: Record<string, unknown>;
}
interface HadithState extends HadithData {
  toggleFavorite: (hadith: Hadith) => void;
  addToHistory: (hadith: Hadith) => void;
  clearHistory: () => void;
  save: (key: string, value: unknown) => void;
  reset: () => void;
}

const INITIAL: HadithData = { favorites: [], history: [], saved: {} };
export const sameHadith = (a: Hadith, b: Hadith) => a.id === b.id && a.collection === b.collection;

export const useHadithStore = create<HadithState>()(
  persist(
    (set) => ({
      ...INITIAL,
      toggleFavorite: (hadith) =>
        set((state) => ({
          favorites: state.favorites.some((item) => sameHadith(item, hadith))
            ? state.favorites.filter((item) => !sameHadith(item, hadith))
            : [hadith, ...state.favorites],
        })),
      addToHistory: (hadith) =>
        set((state) => ({
          history: [
            { at: new Date().toISOString(), hadith },
            ...state.history.filter((item) => !sameHadith(item.hadith, hadith)),
          ].slice(0, 100),
        })),
      clearHistory: () => set({ history: [] }),
      save: (key, value) => set((state) => ({ saved: { ...state.saved, [key]: value } })),
      reset: () => set(INITIAL),
    }),
    {
      name: STORAGE_KEYS.HADITH,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (stored, version) => {
        if (version >= 1) return stored as HadithState;
        // The old copies came from before the sahih filter, so only favorites from the two Sahihs can be trusted.
        const old = (stored ?? {}) as { favorites?: Hadith[] };
        return { ...INITIAL, favorites: (old.favorites ?? []).filter((item) => item.collection !== 'encyclopedia') } as HadithState;
      },
      partialize: ({ favorites, history, saved }) => ({ favorites, history, saved }) as HadithState,
    }
  )
);
