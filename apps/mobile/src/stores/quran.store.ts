import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuranBookmark } from '@/src/types';
import { STORAGE_KEYS } from '@/src/constants/storage';
import {
  addToRanges,
  completeReadingDays,
  pausedDays,
  recordAyah,
  streakOf,
  type Pause,
  type ReadingLog,
} from '@/src/lib/core';
import { reciterFor, surahInfo, validRef, type AyahRef, type ReadMap } from '@/src/lib/quran';

export const DAILY_GOALS = [1, 3, 5, 10, 20];

interface QuranReaderSettings {
  arabicFontSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
  selectedReciter: string;
}

interface QuranData {
  read: ReadMap;
  readingLog: ReadingLog;
  dailyGoal: number;
  /** For travel or illness. */
  pauses: Pause[];
  lastRead: AyahRef | null;
  bookmarks: QuranBookmark[];
  settings: QuranReaderSettings;
}

interface QuranState extends QuranData {
  openAyah: (ref: AyahRef) => void;
  markRead: (ref: AyahRef, today: string) => void;
  setDailyGoal: (goal: number) => void;
  startPause: (today: string) => void;
  endPause: (today: string) => void;
  toggleBookmark: (surahNumber: number, ayahNumber: number) => void;
  updateSettings: (updates: Partial<QuranReaderSettings>) => void;
  reset: () => void;
}

const INITIAL: QuranData = {
  read: {},
  readingLog: {},
  dailyGoal: 3,
  pauses: [],
  lastRead: null,
  bookmarks: [],
  settings: { arabicFontSize: 30, showTranslation: true, showTransliteration: true, selectedReciter: 'ar.alafasy' },
};

export const useQuranStore = create<QuranState>()(
  persist(
    (set) => ({
      ...INITIAL,
      openAyah: (ref) => set({ lastRead: validRef(ref.surah, ref.ayah) }),
      markRead: (ref, today) =>
        set((state) => ({
          read: { ...state.read, [ref.surah]: addToRanges(state.read[ref.surah], ref.ayah) },
          readingLog: recordAyah(state.readingLog, today, ref.surah, ref.ayah, state.dailyGoal),
        })),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
      startPause: (today) =>
        set((state) =>
          state.pauses.some((pause) => !pause.to) ? state : { pauses: [...state.pauses, { from: today, to: null }] }
        ),
      endPause: (today) =>
        set((state) => ({ pauses: state.pauses.map((pause) => (pause.to ? pause : { ...pause, to: today })) })),
      toggleBookmark: (surahNumber, ayahNumber) =>
        set((state) => {
          const id = `${surahNumber}-${ayahNumber}`;
          return state.bookmarks.some((bookmark) => bookmark.id === id)
            ? { bookmarks: state.bookmarks.filter((bookmark) => bookmark.id !== id) }
            : { bookmarks: [{ id, surahNumber, ayahNumber, createdAt: new Date().toISOString() }, ...state.bookmarks] };
        }),
      updateSettings: (updates) => set((state) => ({ settings: { ...state.settings, ...updates } })),
      reset: () => set(INITIAL),
    }),
    {
      name: STORAGE_KEYS.QURAN_PROGRESS,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (stored, version) => {
        if (version >= 1) return stored as QuranState;
        const old = (stored ?? {}) as {
          readingProgress?: Record<string, number>;
          lastReadPosition?: { surahNumber: number; ayahNumber: number } | null;
          bookmarks?: QuranBookmark[];
          settings?: Partial<QuranReaderSettings>;
        };
        const read: ReadMap = {};
        for (const [surah, ayah] of Object.entries(old.readingProgress ?? {})) {
          if (ayah > 0) read[Number(surah)] = [[1, Math.min(ayah, surahInfo(Number(surah)).ayahs)]];
        }
        return {
          ...INITIAL,
          read,
          lastRead: old.lastReadPosition
            ? validRef(old.lastReadPosition.surahNumber, old.lastReadPosition.ayahNumber)
            : null,
          bookmarks: (old.bookmarks ?? []).map((bookmark) => ({
            ...bookmark,
            id: `${bookmark.surahNumber}-${bookmark.ayahNumber}`,
          })),
          settings: {
            ...INITIAL.settings,
            ...old.settings,
            selectedReciter: reciterFor(old.settings?.selectedReciter ?? '').id,
          },
        } as QuranState;
      },
      partialize: ({ read, readingLog, dailyGoal, pauses, lastRead, bookmarks, settings }) =>
        ({ read, readingLog, dailyGoal, pauses, lastRead, bookmarks, settings }) as QuranState,
    }
  )
);

export const quranStreak = ({ readingLog, pauses }: Pick<QuranData, 'readingLog' | 'pauses'>, today: string) =>
  streakOf(completeReadingDays(readingLog), today, pausedDays(pauses, today));
export const isQuranPaused = ({ pauses }: Pick<QuranData, 'pauses'>) => pauses.some((pause) => !pause.to);
export const todayReading = ({ readingLog, dailyGoal }: Pick<QuranData, 'readingLog' | 'dailyGoal'>, today: string) => {
  const day = readingLog[today];
  const count = day?.count ?? 0;
  return { count, goal: dailyGoal, done: Boolean(day && count >= day.goal) || count >= dailyGoal };
};
