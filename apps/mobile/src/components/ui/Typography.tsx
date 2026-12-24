/**
 * =============================================================================
 * IMAAN RISING - Typography Components
 * =============================================================================
 * 
 * Consistent text styling throughout the app.
 * Includes special Arabic text handling for Quran.
 * 
 * =============================================================================
 */

import React from 'react';
import { Text, StyleSheet, TextStyle, TextProps } from 'react-native';
import { useTheme } from '../../contexts/theme.context';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type TypographyVariant = 
  | 'h1' 
  | 'h2' 
  | 'h3' 
  | 'h4' 
  | 'bodyLarge'
  | 'body' 
  | 'bodySmall' 
  | 'caption' 
  | 'label'
  | 'arabic'
  | 'arabicSmall'
  | 'arabicMedium'
  | 'arabicLarge'
  | 'arabicXL';

type TextColor = 'primary' | 'secondary' | 'muted' | 'accent' | 'gold' | 'error' | 'success';

interface TypographyProps extends TextProps {
  children: React.ReactNode;
  variant?: TypographyVariant;
  color?: TextColor;
  center?: boolean;
  bold?: boolean;
  style?: TextStyle;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function Typography({
  children,
  variant = 'body',
  color = 'primary',
  center = false,
  bold = false,
  style,
  ...props
}: TypographyProps) {
  const { colors } = useTheme();

  // Get variant-specific styles
  const getVariantStyles = (): TextStyle => {
    switch (variant) {
      case 'h1':
        return {
          fontSize: 32,
          fontWeight: '700',
          lineHeight: 40,
          letterSpacing: -0.5,
        };
      case 'h2':
        return {
          fontSize: 24,
          fontWeight: '700',
          lineHeight: 32,
          letterSpacing: -0.3,
        };
      case 'h3':
        return {
          fontSize: 20,
          fontWeight: '600',
          lineHeight: 28,
        };
      case 'h4':
        return {
          fontSize: 18,
          fontWeight: '600',
          lineHeight: 24,
        };
      case 'body':
        return {
          fontSize: 16,
          fontWeight: '400',
          lineHeight: 24,
        };
      case 'bodyLarge':
        return {
          fontSize: 18,
          fontWeight: '400',
          lineHeight: 28,
        };
      case 'bodySmall':
        return {
          fontSize: 14,
          fontWeight: '400',
          lineHeight: 20,
        };
      case 'caption':
        return {
          fontSize: 12,
          fontWeight: '400',
          lineHeight: 16,
        };
      case 'label':
        return {
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
          letterSpacing: 0.1,
        };
      case 'arabic':
        return {
          fontSize: 28,
          fontWeight: '400',
          lineHeight: 52,
          fontFamily: 'System', // Will be replaced with Arabic font
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicSmall':
        return {
          fontSize: 22,
          fontWeight: '400',
          lineHeight: 40,
          fontFamily: 'System',
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicMedium':
        return {
          fontSize: 26,
          fontWeight: '400',
          lineHeight: 46,
          fontFamily: 'System',
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicLarge':
        return {
          fontSize: 30,
          fontWeight: '400',
          lineHeight: 54,
          fontFamily: 'System',
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicXL':
        return {
          fontSize: 38,
          fontWeight: '400',
          lineHeight: 64,
          fontFamily: 'System',
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      default:
        return {};
    }
  };

  // Get color styles
  const getColorStyles = (): TextStyle => {
    switch (color) {
      case 'primary':
        return { color: colors.text };
      case 'secondary':
        return { color: colors.textSecondary };
      case 'muted':
        return { color: colors.textMuted };
      case 'accent':
        return { color: colors.primary };
      case 'gold':
        return { color: colors.gold };
      case 'error':
        return { color: colors.error };
      case 'success':
        return { color: colors.success };
      default:
        return {};
    }
  };

  return (
    <Text
      {...props}
      style={[
        getVariantStyles(),
        getColorStyles(),
        center && styles.center,
        bold && styles.bold,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// -----------------------------------------------------------------------------
// Convenience Components
// -----------------------------------------------------------------------------

/**
 * Arabic text component specifically for Quran verses
 * Handles RTL direction and appropriate font
 */
export function ArabicText({
  children,
  size = 'large',
  style,
  ...props
}: {
  children: React.ReactNode;
  size?: 'small' | 'large';
  style?: TextStyle;
} & TextProps) {
  return (
    <Typography
      variant={size === 'large' ? 'arabic' : 'arabicSmall'}
      style={style}
      {...props}
    >
      {children}
    </Typography>
  );
}

/**
 * Surah/Chapter name in Arabic calligraphy style
 */
export function SurahTitle({
  children,
  style,
  ...props
}: {
  children: React.ReactNode;
  style?: TextStyle;
} & TextProps) {
  const { colors } = useTheme();
  
  return (
    <Typography
      variant="arabic"
      style={[
        {
          fontSize: 36,
          lineHeight: 60,
          color: colors.primary,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Typography>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  center: {
    textAlign: 'center',
  },
  bold: {
    fontWeight: '700',
  },
});
