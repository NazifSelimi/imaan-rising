/**
 * ImaanRising - Hadith Store
 * 
 * Zustand store for managing Hadith state across the app.
 * Handles favorites, reading history, and daily hadith.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Hadith, HadithCollection } from '@/src/types';

// ============================================
// Types
// ============================================

interface HadithReadHistory {
  hadithId: number;
  collection: HadithCollection;
  readAt: string;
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
  
  // Actions
  addToFavorites: (hadith: Hadith) => void;
  removeFromFavorites: (hadithId: number, collection: HadithCollection) => void;
  isFavorite: (hadithId: number, collection: HadithCollection) => boolean;
  
  addToHistory: (hadith: Hadith) => void;
  clearHistory: () => void;
  
  setDailyHadith: (hadith: Hadith) => void;
  setSelectedCollection: (collection: HadithCollection) => void;
  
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
      }),
    }
  )
);
