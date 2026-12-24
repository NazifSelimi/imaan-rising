import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuranBookmark } from '@/src/types';
import { STORAGE_KEYS } from '@/src/constants';

type ReadingProgress = Record<number, number>;

interface QuranReaderSettings {
  arabicFontSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
  selectedReciter: string;
}

interface QuranState {
  readingProgress: ReadingProgress;
  lastReadPosition: { surahNumber: number; ayahNumber: number } | null;
  bookmarks: QuranBookmark[];
  totalVersesRead: number;
  totalHasanat: number;
  settings: QuranReaderSettings;
  updateProgress: (surahNumber: number, ayahNumber: number, totalAyahs?: number) => void;
  setLastReadPosition: (surahNumber: number, ayahNumber: number) => void;
  addBookmark: (surahNumber: number, ayahNumber: number, note?: string, color?: string) => void;
  removeBookmark: (surahNumber: number, ayahNumber: number) => void;
  isBookmarked: (surahNumber: number, ayahNumber: number) => boolean;
  calculateHasanat: () => number;
  updateSettings: (updates: Partial<QuranReaderSettings>) => void;
}

const INITIAL_STATE = {
  readingProgress: {},
  lastReadPosition: null,
  bookmarks: [],
  totalVersesRead: 0,
  totalHasanat: 0,
  settings: {
    arabicFontSize: 28,
    showTranslation: true,
    showTransliteration: true,
    selectedReciter: 'ar.alafasy',
  },
};

export const useQuranStore = create<QuranState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      updateProgress: (surahNumber, ayahNumber) => {
        set((state) => ({
          ...(function () {
            const readingProgress = {
              ...state.readingProgress,
              [surahNumber]: Math.max(state.readingProgress[surahNumber] ?? 0, ayahNumber),
            };

            const totalVersesRead = Object.values(readingProgress).reduce((sum, value) => sum + value, 0);

            return {
              readingProgress,
              lastReadPosition: { surahNumber, ayahNumber },
              totalVersesRead,
              totalHasanat: totalVersesRead * 10,
            };
          })(),
        }));
      },
      setLastReadPosition: (surahNumber, ayahNumber) => {
        set({ lastReadPosition: { surahNumber, ayahNumber } });
      },
      addBookmark: (surahNumber, ayahNumber, note, color) => {
        set((state) => {
          if (state.bookmarks.some((bookmark) => bookmark.surahNumber === surahNumber && bookmark.ayahNumber === ayahNumber)) {
            return state;
          }

          return {
            bookmarks: [
              ...state.bookmarks,
              {
                id: `${surahNumber}-${ayahNumber}`,
                surahNumber,
                ayahNumber,
                note,
                color,
                createdAt: new Date().toISOString(),
              },
            ],
          };
        });
      },
      removeBookmark: (surahNumber, ayahNumber) => {
        set((state) => ({
          bookmarks: state.bookmarks.filter(
            (bookmark) => !(bookmark.surahNumber === surahNumber && bookmark.ayahNumber === ayahNumber)
          ),
        }));
      },
      isBookmarked: (surahNumber, ayahNumber) =>
        get().bookmarks.some(
          (bookmark) => bookmark.surahNumber === surahNumber && bookmark.ayahNumber === ayahNumber
        ),
      calculateHasanat: () => get().totalHasanat,
      updateSettings: (updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...updates,
          },
        }));
      },
    }),
    {
      name: STORAGE_KEYS.QURAN_PROGRESS,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const useLastRead = () => useQuranStore((state) => state.lastReadPosition);
export const useHasanat = () => useQuranStore((state) => state.totalHasanat);
export const useStreak = () => 0;
export const useBookmarks = () => useQuranStore((state) => state.bookmarks);
export const useTodayProgress = () => useQuranStore((state) => state.totalVersesRead);
