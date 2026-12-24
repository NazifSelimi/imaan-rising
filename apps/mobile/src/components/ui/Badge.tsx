/**
 * =============================================================================
 * IMAAN RISING - Badge Component
 * =============================================================================
 * 
 * Small badge/tag component for labels, counts, and status indicators.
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

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'gold' | 'outline';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  style?: ViewStyle;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  style,
}: BadgeProps) {
  const { colors, isDark } = useTheme();

  // Get variant-specific styles
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: colors.primary + '20',
          textColor: colors.primary,
        };
      case 'success':
        return {
          backgroundColor: colors.success + '20',
          textColor: colors.success,
        };
      case 'warning':
        return {
          backgroundColor: colors.warning + '20',
          textColor: colors.warning,
        };
      case 'error':
        return {
          backgroundColor: colors.error + '20',
          textColor: colors.error,
        };
      case 'gold':
        return {
          backgroundColor: colors.gold + '20',
          textColor: colors.gold,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          textColor: colors.textSecondary,
          borderColor: colors.border,
          borderWidth: 1,
        };
      default:
        return {
          backgroundColor: colors.backgroundSecondary,
          textColor: colors.textSecondary,
          borderColor: 'transparent',
          borderWidth: 0,
        };
    }
  };

  const variantStyles = getVariantStyles();
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantStyles.backgroundColor,
          borderColor: variantStyles.borderColor,
          borderWidth: variantStyles.borderWidth,
          paddingHorizontal: isSmall ? 8 : 12,
          paddingVertical: isSmall ? 2 : 4,
        },
        style,
      ]}
    >
      <Typography
        variant={isSmall ? 'caption' : 'label'}
        style={{ color: variantStyles.textColor }}
      >
        {children}
      </Typography>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Notification Badge (for counts)
// -----------------------------------------------------------------------------

interface NotificationBadgeProps {
  count: number;
  max?: number;
  style?: ViewStyle;
}

export function NotificationBadge({
  count,
  max = 99,
  style,
}: NotificationBadgeProps) {
  const { colors } = useTheme();

  if (count <= 0) return null;

  const displayCount = count > max ? `${max}+` : count.toString();

  return (
    <View
      style={[
        styles.notificationBadge,
        { backgroundColor: colors.error },
        style,
      ]}
    >
      <Typography
        variant="caption"
        style={styles.notificationText}
      >
        {displayCount}
      </Typography>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  notificationBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  notificationText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
});
