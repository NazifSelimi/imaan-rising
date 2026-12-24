/**
 * ImaanRising - User Settings Store
 * 
 * Manages user preferences and settings using Zustand.
 * Persists data to AsyncStorage for offline access.
 * 
 * Usage:
 * import { useUserStore } from '@/src/stores/user.store';
 * 
 * const { settings, updateSettings, setGender } = useUserStore();
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 1. Sync settings with Laravel when user is authenticated:
 * 
 *    const syncWithBackend = async () => {
 *      try {
 *        await backendApi.post('/user/settings', settings);
 *      } catch (error) {
 *        console.error('Failed to sync settings');
 *      }
 *    };
 * 
 * 2. Load settings from backend on app start for logged-in users:
 * 
 *    const loadFromBackend = async () => {
 *      const response = await backendApi.get('/user/settings');
 *      set({ settings: response.data });
 *    };
 * 
 * 3. Add authentication state tracking
 */

import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserSettings, Gender, SupportedLanguage, CalculationMethod, UserLocation } from '@/src/types';
import { DEFAULT_USER_SETTINGS, STORAGE_KEYS, DEFAULT_TRANSLATIONS } from '@/src/constants';
import { changeLanguage } from '@/src/i18n';

/**
 * User store state interface
 */
interface UserState {
  // Current settings
  settings: UserSettings;
  preferences: UserSettings;
  hasCompletedOnboarding: boolean;
  
  // Loading state
  isLoading: boolean;
  isInitialized: boolean;
  
  // Actions
  initializeStore: () => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => void;
  setGender: (gender: Gender) => void;
  setLanguage: (language: SupportedLanguage) => void;
  setLocation: (location: UserLocation) => void;
  setPrayerMethod: (method: CalculationMethod) => void;
  setPrayerNotificationsEnabled: (enabled: boolean) => void;
  setNotificationMinutesBefore: (minutes: number) => void;
  setAdhanSoundEnabled: (enabled: boolean) => void;
  setQuranFontSize: (size: UserSettings['quranFontSize']) => void;
  setTheme: (theme: UserSettings['theme']) => void;
  completeOnboarding: () => void;
  resetSettings: () => void;
  
  // TODO: Add these when Laravel backend is ready
  // syncWithBackend: () => Promise<void>;
  // loadFromBackend: () => Promise<void>;
}

/**
 * User settings store
 * Persisted to AsyncStorage for offline access
 */
export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      // Initial state
      settings: DEFAULT_USER_SETTINGS,
      preferences: DEFAULT_USER_SETTINGS,
      hasCompletedOnboarding: DEFAULT_USER_SETTINGS.hasCompletedOnboarding,
      isLoading: false,
      isInitialized: false,
      
      /**
       * Initialize the store
       * Called on app start to ensure settings are loaded
       */
      initializeStore: async () => {
        set({ isLoading: true });
        try {
          // Settings are automatically loaded by zustand persist
          // Add any additional initialization logic here
          set({ isInitialized: true, isLoading: false });
        } catch (error) {
          console.error('[UserStore] Failed to initialize:', error);
          set({ isLoading: false });
        }
      },
      
      /**
       * Update multiple settings at once
       */
      updateSettings: (updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...updates,
          },
          preferences: {
            ...state.settings,
            ...updates,
          },
          hasCompletedOnboarding:
            (updates.hasCompletedOnboarding ?? state.settings.hasCompletedOnboarding),
        }));
        
        // TODO: Trigger backend sync if user is authenticated
        // get().syncWithBackend();
      },
      
      /**
       * Set user gender for personalized experience
       */
      setGender: (gender) => {
        set((state) => ({
          settings: {
            ...state.settings,
            gender,
          },
          preferences: {
            ...state.settings,
            gender,
          },
        }));
      },
      
      /**
       * Set app language
       * Also updates the default Quran translation
       */
      setLanguage: (language) => {
        void changeLanguage(language);

        set((state) => ({
          settings: {
            ...state.settings,
            language,
            // Update Quran translation to match language
            quranTranslation: DEFAULT_TRANSLATIONS[language],
          },
          preferences: {
            ...state.settings,
            language,
            quranTranslation: DEFAULT_TRANSLATIONS[language],
          },
        }));
      },
      
      /**
       * Set user location for prayer times
       */
      setLocation: (location) => {
        set((state) => ({
          settings: {
            ...state.settings,
            location,
            prayerCalculationMethod:
              location.calculationMethod ?? state.settings.prayerCalculationMethod,
          },
          preferences: {
            ...state.settings,
            location,
            prayerCalculationMethod:
              location.calculationMethod ?? state.settings.prayerCalculationMethod,
          },
        }));
      },
      
      /**
       * Set prayer calculation method
       */
      setPrayerMethod: (method) => {
        set((state) => ({
          settings: {
            ...state.settings,
            prayerCalculationMethod: method,
            location: state.settings.location
              ? {
                  ...state.settings.location,
                  calculationMethod: method,
                }
              : state.settings.location,
          },
          preferences: {
            ...state.settings,
            prayerCalculationMethod: method,
            location: state.settings.location
              ? {
                  ...state.settings.location,
                  calculationMethod: method,
                }
              : state.settings.location,
          },
        }));
      },

      setPrayerNotificationsEnabled: (enabled) => {
        set((state) => ({
          settings: {
            ...state.settings,
            prayerNotificationsEnabled: enabled,
          },
          preferences: {
            ...state.settings,
            prayerNotificationsEnabled: enabled,
          },
        }));
      },

      setNotificationMinutesBefore: (minutes) => {
        set((state) => ({
          settings: {
            ...state.settings,
            notificationMinutesBefore: minutes,
          },
          preferences: {
            ...state.settings,
            notificationMinutesBefore: minutes,
          },
        }));
      },

      setAdhanSoundEnabled: (enabled) => {
        set((state) => ({
          settings: {
            ...state.settings,
            adhanSoundEnabled: enabled,
          },
          preferences: {
            ...state.settings,
            adhanSoundEnabled: enabled,
          },
        }));
      },
      
      /**
       * Set Quran font size
       */
      setQuranFontSize: (size) => {
        set((state) => ({
          settings: {
            ...state.settings,
            quranFontSize: size,
          },
          preferences: {
            ...state.settings,
            quranFontSize: size,
          },
        }));
      },
      
      /**
       * Set app theme
       */
      setTheme: (theme) => {
        set((state) => ({
          settings: {
            ...state.settings,
            theme,
          },
          preferences: {
            ...state.settings,
            theme,
          },
        }));
      },
      
      /**
       * Mark onboarding as complete
       */
      completeOnboarding: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            hasCompletedOnboarding: true,
          },
          preferences: {
            ...state.settings,
            hasCompletedOnboarding: true,
          },
          hasCompletedOnboarding: true,
        }));
      },
      
      /**
       * Reset all settings to defaults
       */
      resetSettings: () => {
        set({
          settings: DEFAULT_USER_SETTINGS,
          preferences: DEFAULT_USER_SETTINGS,
          hasCompletedOnboarding: DEFAULT_USER_SETTINGS.hasCompletedOnboarding,
        });
      },
    }),
    {
      name: STORAGE_KEYS.USER_SETTINGS,
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist settings, not loading states
      partialize: (state) => ({ settings: state.settings }),
      onRehydrateStorage: () => (state, error) => {
        if (error || !state?.settings) {
          return;
        }

        void changeLanguage(state.settings.language);
        state.updateSettings(state.settings);
      },
    }
  )
);

/**
 * Selector hooks for specific settings
 * Use these for optimized re-renders
 */
export const useGender = () => useUserStore((state) => state.settings.gender);
export const useLanguage = () => useUserStore((state) => state.settings.language);
export const useLocation = () => useUserStore((state) => state.settings.location);
export const usePrayerMethod = () => useUserStore((state) => state.settings.prayerCalculationMethod);
export const useTheme = () => useUserStore((state) => state.settings.theme);
export const useHasCompletedOnboarding = () => useUserStore((state) => state.settings.hasCompletedOnboarding);
