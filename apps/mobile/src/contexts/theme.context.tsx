/**
 * =============================================================================
 * IMAAN RISING - Theme Context
 * =============================================================================
 * 
 * Provides theme management (light/dark mode) throughout the app.
 * 
 * LARAVEL BACKEND INTEGRATION:
 * - User theme preferences should be synced with the backend
 * - Endpoint: PUT /api/user/preferences
 * - Payload: { theme: 'light' | 'dark' | 'system' }
 * 
 * =============================================================================
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeColors {
  // Primary brand colors
  primary: string;
  primaryLight: string;
  primaryDark: string;
  
  // Secondary/accent colors
  secondary: string;
  accent: string;
  gold: string;
  
  // Background colors
  background: string;
  backgroundSecondary: string;
  card: string;
  
  // Text colors
  text: string;
  textSecondary: string;
  textMuted: string;
  
  // Status colors
  success: string;
  warning: string;
  error: string;
  
  // Border and divider
  border: string;
  divider: string;
  
  // Special Islamic theme colors
  islamicGreen: string;
  islamicGold: string;
  prayerHighlight: string;
}

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

// -----------------------------------------------------------------------------
// Theme Definitions
// -----------------------------------------------------------------------------

/**
 * Light theme colors - Modern minimal Islamic aesthetic
 * Uses sage green as primary with warm cream backgrounds
 */
const lightColors: ThemeColors = {
  // Primary - Sage Green (Islamic green, modernized)
  primary: '#2D5A45',
  primaryLight: '#4A7A65',
  primaryDark: '#1E3D2F',
  
  // Secondary - Warm cream and gold accents
  secondary: '#F5F0E8',
  accent: '#C9A959',
  gold: '#D4AF37',
  
  // Backgrounds - Clean whites and creams
  background: '#FAFAF8',
  backgroundSecondary: '#F5F0E8',
  card: '#FFFFFF',
  
  // Text - Deep charcoals for readability
  text: '#1A1A1A',
  textSecondary: '#4A4A4A',
  textMuted: '#8A8A8A',
  
  // Status colors
  success: '#2D5A45',
  warning: '#E6A23C',
  error: '#C53030',
  
  // Borders
  border: '#E5E0D8',
  divider: '#EDE8E0',
  
  // Islamic theme
  islamicGreen: '#2D5A45',
  islamicGold: '#C9A959',
  prayerHighlight: '#FFF8E7',
};

/**
 * Dark theme colors - Elegant dark mode with same accent system
 */
const darkColors: ThemeColors = {
  // Primary - Same sage green, works well on dark
  primary: '#4A7A65',
  primaryLight: '#5D9A7F',
  primaryDark: '#2D5A45',
  
  // Secondary
  secondary: '#2A2A28',
  accent: '#D4AF37',
  gold: '#E5C158',
  
  // Backgrounds - Deep charcoals
  background: '#121212',
  backgroundSecondary: '#1E1E1E',
  card: '#252525',
  
  // Text - Light colors for dark mode
  text: '#F5F5F5',
  textSecondary: '#B0B0B0',
  textMuted: '#707070',
  
  // Status colors (slightly adjusted for dark)
  success: '#4A7A65',
  warning: '#F0B429',
  error: '#E53E3E',
  
  // Borders
  border: '#3A3A3A',
  divider: '#2F2F2F',
  
  // Islamic theme
  islamicGreen: '#4A7A65',
  islamicGold: '#D4AF37',
  prayerHighlight: '#2A2518',
};

// -----------------------------------------------------------------------------
// Context
// -----------------------------------------------------------------------------

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@imaan_rising_theme';

// -----------------------------------------------------------------------------
// Provider Component
// -----------------------------------------------------------------------------

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved theme preference on mount
  useEffect(() => {
    loadThemePreference();
  }, []);

  /**
   * Load theme preference from AsyncStorage
   * TODO: Also fetch from Laravel backend when user is authenticated
   */
  const loadThemePreference = async () => {
    try {
      const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedMode && ['light', 'dark', 'system'].includes(savedMode)) {
        setModeState(savedMode as ThemeMode);
      }
    } catch (error) {
      console.error('[ImaanRising] Failed to load theme preference:', error);
    } finally {
      setIsLoaded(true);
    }
  };

  /**
   * Save theme preference to AsyncStorage
   * 
   * LARAVEL INTEGRATION:
   * When connected to backend, also sync to:
   * PUT /api/user/preferences
   * { theme: mode }
   */
  const setMode = async (newMode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
      setModeState(newMode);
      
      // TODO: Sync with Laravel backend
      // await apiClient.put('/user/preferences', { theme: newMode });
    } catch (error) {
      console.error('[ImaanRising] Failed to save theme preference:', error);
    }
  };

  /**
   * Toggle between light and dark modes
   * If currently on system, switches to opposite of system preference
   */
  const toggleTheme = () => {
    if (mode === 'system') {
      setMode(systemColorScheme === 'dark' ? 'light' : 'dark');
    } else {
      setMode(mode === 'dark' ? 'light' : 'dark');
    }
  };

  // Calculate actual dark mode state
  const isDark = mode === 'system' 
    ? systemColorScheme === 'dark' 
    : mode === 'dark';

  // Select appropriate color palette
  const colors = isDark ? darkColors : lightColors;

  // Don't render children until theme is loaded to prevent flash
  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider 
      value={{ 
        mode, 
        isDark, 
        colors, 
        setMode, 
        toggleTheme 
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// -----------------------------------------------------------------------------
// Hook
// -----------------------------------------------------------------------------

/**
 * Custom hook to access theme context
 * @throws Error if used outside ThemeProvider
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// -----------------------------------------------------------------------------
// Exports
// -----------------------------------------------------------------------------

export { lightColors, darkColors };
export type { ThemeMode, ThemeColors, ThemeContextType };
