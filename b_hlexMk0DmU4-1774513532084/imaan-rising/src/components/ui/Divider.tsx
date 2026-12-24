/**
 * =============================================================================
 * IMAAN RISING - Divider Component
 * =============================================================================
 * 
 * Simple divider/separator component.
 * 
 * =============================================================================
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../contexts/theme.context';
import { Typography } from './Typography';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  spacing?: number;
  color?: string;
  style?: ViewStyle;
}

interface LabeledDividerProps {
  label: string;
  spacing?: number;
  style?: ViewStyle;
}

// -----------------------------------------------------------------------------
// Simple Divider
// -----------------------------------------------------------------------------

export function Divider({
  orientation = 'horizontal',
  spacing = 16,
  color,
  style,
}: DividerProps) {
  const { colors } = useTheme();
  const dividerColor = color || colors.divider;

  if (orientation === 'vertical') {
    return (
      <View
        style={[
          styles.vertical,
          {
            backgroundColor: dividerColor,
            marginHorizontal: spacing,
          },
          style,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.horizontal,
        {
          backgroundColor: dividerColor,
          marginVertical: spacing,
        },
        style,
      ]}
    />
  );
}

// -----------------------------------------------------------------------------
// Labeled Divider
// -----------------------------------------------------------------------------

export function LabeledDivider({
  label,
  spacing = 16,
  style,
}: LabeledDividerProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.labeledContainer, { marginVertical: spacing }, style]}>
      <View style={[styles.labeledLine, { backgroundColor: colors.divider }]} />
      <Typography variant="caption" color="muted" style={styles.labeledText}>
        {label}
      </Typography>
      <View style={[styles.labeledLine, { backgroundColor: colors.divider }]} />
    </View>
  );
}

// -----------------------------------------------------------------------------
// Islamic Ornament Divider
// -----------------------------------------------------------------------------

interface OrnamentDividerProps {
  spacing?: number;
  style?: ViewStyle;
}

/**
 * Decorative divider with Islamic geometric pattern
 * Used between Quran verses or sections
 */
export function OrnamentDivider({ spacing = 24, style }: OrnamentDividerProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.ornamentContainer, { marginVertical: spacing }, style]}>
      <View style={[styles.ornamentLine, { backgroundColor: colors.border }]} />
      <View style={[styles.ornamentDiamond, { borderColor: colors.gold }]}>
        <View style={[styles.ornamentDiamondInner, { backgroundColor: colors.gold }]} />
      </View>
      <View style={[styles.ornamentLine, { backgroundColor: colors.border }]} />
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  horizontal: {
    height: 1,
    width: '100%',
  },
  vertical: {
    width: 1,
    height: '100%',
  },
  labeledContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  labeledLine: {
    flex: 1,
    height: 1,
  },
  labeledText: {
    marginHorizontal: 16,
  },
  ornamentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ornamentLine: {
    flex: 1,
    height: 1,
    maxWidth: 80,
  },
  ornamentDiamond: {
    width: 12,
    height: 12,
    borderWidth: 1,
    borderRadius: 2,
    transform: [{ rotate: '45deg' }],
    marginHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ornamentDiamondInner: {
    width: 4,
    height: 4,
    borderRadius: 1,
  },
});
