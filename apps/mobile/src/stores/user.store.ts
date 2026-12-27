import { create } from 'zustand/index.js';
import { persist, createJSONStorage } from 'zustand/middleware.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserLocation, UserSettings } from '@/src/types';
import { DEFAULT_SETTINGS } from '@/src/constants';
import { STORAGE_KEYS } from '@/src/constants/storage';

interface UserState {
  settings: UserSettings;
  update: (changes: Partial<UserSettings>) => void;
  setLocation: (location: UserLocation) => void;
  reset: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      update: (changes) => set((state) => ({ settings: { ...state.settings, ...changes } })),
      setLocation: (location) =>
        set((state) => ({
          settings: {
            ...state.settings,
            location,
            prayerCalculationMethod: location.calculationMethod ?? state.settings.prayerCalculationMethod,
            // Adjustments belong to one mosque, not to the next city.
            prayerOffsets: {},
          },
        })),
      reset: () => set((state) => ({ settings: { ...DEFAULT_SETTINGS, language: state.settings.language } })),
    }),
    {
      name: STORAGE_KEYS.USER_SETTINGS,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (stored, version) => {
        if (version >= 1) return stored as UserState;
        const old = ((stored as { settings?: Partial<UserSettings> & { adhanSoundEnabled?: boolean } })?.settings ?? {});
        const kept = Object.fromEntries(Object.entries(old).filter(([key]) => key in DEFAULT_SETTINGS));
        return { settings: { ...DEFAULT_SETTINGS, ...kept, reminderSound: old.adhanSoundEnabled !== false } } as UserState;
      },
      partialize: ({ settings }) => ({ settings }) as UserState,
    }
  )
);

export const useLanguage = () => useUserStore((state) => state.settings.language);
