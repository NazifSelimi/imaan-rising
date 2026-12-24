/**
 * ImaanRising - Hadith Store
 * 
 * Zustand store for managing Hadith state across the app.
 * Handles favorites, reading history, and daily hadith.
 */

import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Hadith,
  HadithBook,
  HadithCollection,
  HadithCollectionSummary,
  SupportedLanguage,
} from '@/src/types';

// ============================================
// Types
// ============================================

interface HadithReadHistory {
  hadithId: number;
  collection: HadithCollection;
  readAt: string;
  hadith?: Hadith;
}

interface HadithState {
  // Favorites
  favorites: Hadith[];
  
  // Reading history
  readingHistory: HadithReadHistory[];
  
  // Daily hadith
  dailyHadith: Hadith | null;
  dailyHadithDate: string | null;
  
  // Selected collection for browsing
  selectedCollection: HadithCollection;
  collectionSummariesByLanguage: Partial<Record<SupportedLanguage, HadithCollectionSummary[]>>;
  booksByLanguageAndCollection: Record<string, HadithBook[]>;
  hadithsByLanguageAndBook: Record<string, Hadith[]>;
  
  // Actions
  addToFavorites: (hadith: Hadith) => void;
  removeFromFavorites: (hadithId: number, collection: HadithCollection) => void;
  isFavorite: (hadithId: number, collection: HadithCollection) => boolean;
  
  addToHistory: (hadith: Hadith) => void;
  clearHistory: () => void;
  
  setDailyHadith: (hadith: Hadith) => void;
  setSelectedCollection: (collection: HadithCollection) => void;
  setCollectionSummaries: (language: SupportedLanguage, collections: HadithCollectionSummary[]) => void;
  getCollectionSummaries: (language: SupportedLanguage) => HadithCollectionSummary[] | null;
  setBooks: (language: SupportedLanguage, collection: HadithCollection, books: HadithBook[]) => void;
  getBooks: (language: SupportedLanguage, collection: HadithCollection) => HadithBook[] | null;
  setHadithsByBook: (language: SupportedLanguage, collection: HadithCollection, bookNumber: number, hadiths: Hadith[]) => void;
  getHadithsByBook: (language: SupportedLanguage, collection: HadithCollection, bookNumber: number) => Hadith[] | null;
  
  // Computed
  getFavoritesByCollection: (collection: HadithCollection) => Hadith[];
  getRecentHistory: (limit?: number) => HadithReadHistory[];
}

// ============================================
// Store
// ============================================

export const useHadithStore = create<HadithState>()(
  persist(
    (set, get) => ({
      // Initial state
      favorites: [],
      readingHistory: [],
      dailyHadith: null,
      dailyHadithDate: null,
      selectedCollection: 'bukhari',
      collectionSummariesByLanguage: {},
      booksByLanguageAndCollection: {},
      hadithsByLanguageAndBook: {},

      // Add hadith to favorites
      addToFavorites: (hadith: Hadith) => {
        const { favorites } = get();
        const exists = favorites.some(
          (h) => h.id === hadith.id && h.collection === hadith.collection
        );
        
        if (!exists) {
          set({ favorites: [...favorites, hadith] });
        }
      },

      // Remove hadith from favorites
      removeFromFavorites: (hadithId: number, collection: HadithCollection) => {
        const { favorites } = get();
        set({
          favorites: favorites.filter(
            (h) => !(h.id === hadithId && h.collection === collection)
          ),
        });
      },

      // Check if hadith is favorited
      isFavorite: (hadithId: number, collection: HadithCollection) => {
        const { favorites } = get();
        return favorites.some(
          (h) => h.id === hadithId && h.collection === collection
        );
      },

      // Add hadith to reading history
      addToHistory: (hadith: Hadith) => {
        const { readingHistory } = get();
        
        // Remove if already exists to avoid duplicates
        const filteredHistory = readingHistory.filter(
          (h) => !(h.hadithId === hadith.id && h.collection === hadith.collection)
        );
        
        // Add to beginning of history
        const newEntry: HadithReadHistory = {
          hadithId: hadith.id,
          collection: hadith.collection,
          readAt: new Date().toISOString(),
          hadith,
        };
        
        // Keep only last 100 items
        const updatedHistory = [newEntry, ...filteredHistory].slice(0, 100);
        
        set({ readingHistory: updatedHistory });
      },

      // Clear reading history
      clearHistory: () => {
        set({ readingHistory: [] });
      },

      // Set daily hadith
      setDailyHadith: (hadith: Hadith) => {
        const today = new Date().toISOString().split('T')[0];
        set({
          dailyHadith: hadith,
          dailyHadithDate: today,
        });
      },

      // Set selected collection
      setSelectedCollection: (collection: HadithCollection) => {
        set({ selectedCollection: collection });
      },

      setCollectionSummaries: (language, collections) => {
        set((state) => ({
          collectionSummariesByLanguage: {
            ...state.collectionSummariesByLanguage,
            [language]: collections,
          },
        }));
      },

      getCollectionSummaries: (language) => {
        const { collectionSummariesByLanguage } = get();
        return collectionSummariesByLanguage[language] ?? null;
      },

      setBooks: (language, collection, books) => {
        const key = `${language}:${collection}`;
        set((state) => ({
          booksByLanguageAndCollection: {
            ...state.booksByLanguageAndCollection,
            [key]: books,
          },
        }));
      },

      getBooks: (language, collection) => {
        const { booksByLanguageAndCollection } = get();
        return booksByLanguageAndCollection[`${language}:${collection}`] ?? null;
      },

      setHadithsByBook: (language, collection, bookNumber, hadiths) => {
        const key = `${language}:${collection}:${bookNumber}`;
        set((state) => ({
          hadithsByLanguageAndBook: {
            ...state.hadithsByLanguageAndBook,
            [key]: hadiths,
          },
        }));
      },

      getHadithsByBook: (language, collection, bookNumber) => {
        const { hadithsByLanguageAndBook } = get();
        return hadithsByLanguageAndBook[`${language}:${collection}:${bookNumber}`] ?? null;
      },

      // Get favorites by collection
      getFavoritesByCollection: (collection: HadithCollection) => {
        const { favorites } = get();
        return favorites.filter((h) => h.collection === collection);
      },

      // Get recent history
      getRecentHistory: (limit: number = 10) => {
        const { readingHistory } = get();
        return readingHistory.slice(0, limit);
      },
    }),
    {
      name: '@imaanrising/hadith_store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        favorites: state.favorites,
        readingHistory: state.readingHistory,
        dailyHadith: state.dailyHadith,
        dailyHadithDate: state.dailyHadithDate,
        selectedCollection: state.selectedCollection,
        collectionSummariesByLanguage: state.collectionSummariesByLanguage,
        booksByLanguageAndCollection: state.booksByLanguageAndCollection,
        hadithsByLanguageAndBook: state.hadithsByLanguageAndBook,
      }),
    }
  )
);
