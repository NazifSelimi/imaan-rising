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
import { Text, StyleSheet, StyleProp, TextStyle, TextProps } from 'react-native';
import { useTheme } from '../../contexts/theme.context';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export const ARABIC_FONT = 'AmiriQuran_400Regular';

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
  style?: StyleProp<TextStyle>;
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
  const { colors, isDark } = useTheme();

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
          fontFamily: ARABIC_FONT,
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicSmall':
        return {
          fontSize: 22,
          fontWeight: '400',
          fontFamily: ARABIC_FONT,
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicMedium':
        return {
          fontSize: 26,
          fontWeight: '400',
          fontFamily: ARABIC_FONT,
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicLarge':
        return {
          fontSize: 30,
          fontWeight: '400',
          fontFamily: ARABIC_FONT,
          textAlign: 'right',
          writingDirection: 'rtl',
        };
      case 'arabicXL':
        return {
          fontSize: 38,
          fontWeight: '400',
          fontFamily: ARABIC_FONT,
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
        // The brand green is too dark for text on a dark background.
        return { color: isDark ? '#8FC3AB' : colors.primary };
      case 'gold':
        // Bright gold cannot be read on white.
        return { color: isDark ? colors.gold : '#80640F' };
      case 'error':
        return { color: colors.error };
      case 'success':
        return { color: colors.success };
      default:
        return {};
    }
  };

  // The Quran font needs 2.45 times its size per line, and its lowest marks reach a little further. With less,
  // iPhones cut off vowel marks, so this always wins over other styles.
  const variantStyle = getVariantStyles();
  const arabicSize = variant.startsWith('arabic') ? (StyleSheet.flatten([variantStyle, style])?.fontSize ?? 28) : 0;
  const arabicSpace = arabicSize ? { lineHeight: Math.ceil(arabicSize * 2.45), paddingBottom: Math.ceil(arabicSize * 0.22) } : undefined;

  return (
    <Text
      {...props}
      style={[
        variantStyle,
        getColorStyles(),
        center && styles.center,
        bold && styles.bold,
        style,
        arabicSpace,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  center: {
    textAlign: 'center',
  },
  bold: {
    fontWeight: '700',
  },
});
