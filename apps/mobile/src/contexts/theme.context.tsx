/** Light and dark colors. The choice itself lives in the user settings. */

import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useUserStore } from '@/src/stores/user.store';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------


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
  isDark: boolean;
  colors: ThemeColors;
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
  textMuted: '#6A6A66',
  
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
  textMuted: '#9C9C9C',
  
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

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const mode = useUserStore((state) => state.settings.theme);
  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const value = useMemo(() => ({ isDark, colors: isDark ? darkColors : lightColors }), [isDark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}

export { lightColors, darkColors };
export type { ThemeColors, ThemeContextType };
