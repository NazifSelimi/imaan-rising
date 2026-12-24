/**
 * =============================================================================
 * IMAAN RISING - Icon Component
 * =============================================================================
 * 
 * Wrapper around Expo Vector Icons with consistent sizing and theming.
 * Uses Feather icons as primary set for modern minimal aesthetic.
 * 
 * =============================================================================
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Feather, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/theme.context';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type IconSet = 'feather' | 'material' | 'ionicons';
type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Feather icon names (subset of commonly used)
type FeatherIconName = 
  | 'home' | 'book' | 'book-open' | 'clock' | 'compass'
  | 'settings' | 'user' | 'heart' | 'bookmark' | 'search'
  | 'play' | 'pause' | 'skip-forward' | 'skip-back' | 'volume-2'
  | 'check' | 'x' | 'plus' | 'minus' | 'chevron-right' | 'chevron-left'
  | 'chevron-down' | 'chevron-up' | 'arrow-left' | 'arrow-right'
  | 'sun' | 'moon' | 'star' | 'bell' | 'calendar' | 'list'
  | 'grid' | 'filter' | 'share' | 'download' | 'upload'
  | 'refresh-cw' | 'repeat' | 'shuffle' | 'globe' | 'map-pin'
  | 'info' | 'alert-circle' | 'check-circle' | 'x-circle';

// Material Community icons (for Islamic-specific icons)
type MaterialIconName =
  | 'mosque' | 'book-cross' | 'hands-pray' | 'weather-sunset-up'
  | 'weather-sunset-down' | 'weather-sunny' | 'weather-night'
  | 'timer-sand' | 'counter' | 'meditation' | 'account-group';

interface IconProps {
  name: FeatherIconName | MaterialIconName | string;
  set?: IconSet;
  size?: IconSize | number;
  color?: string;
  style?: ViewStyle;
}

// -----------------------------------------------------------------------------
// Size Mapping
// -----------------------------------------------------------------------------

const sizeMap: Record<IconSize, number> = {
  xs: 14,
  sm: 18,
  md: 24,
  lg: 32,
  xl: 48,
};

const ICON_ALIASES: Record<string, { name: string; set: IconSet }> = {
  expand: { name: 'expand', set: 'ionicons' },
  'heart-filled': { name: 'heart', set: 'ionicons' },
  refresh: { name: 'refresh-cw', set: 'feather' },
  sunrise: { name: 'weather-sunset-up', set: 'material' },
  sunset: { name: 'weather-sunset-down', set: 'material' },
  mosque: { name: 'mosque', set: 'material' },
  food: { name: 'restaurant', set: 'ionicons' },
  plane: { name: 'airplane', set: 'ionicons' },
  'hands-pray': { name: 'hands-pray', set: 'material' },
  'book-cross': { name: 'book-cross', set: 'material' },
};

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function Icon({
  name,
  set = 'feather',
  size = 'md',
  color,
  style,
}: IconProps) {
  const { colors } = useTheme();
  
  const iconSize = typeof size === 'number' ? size : sizeMap[size];
  const iconColor = color || colors.text;
  const alias = ICON_ALIASES[name];
  const resolvedName = alias?.name ?? name;
  const resolvedSet = alias?.set ?? set;

  const iconProps = {
    name: resolvedName as any,
    size: iconSize,
    color: iconColor,
  };

  const renderIcon = () => {
    switch (resolvedSet) {
      case 'material':
        return <MaterialCommunityIcons {...iconProps} />;
      case 'ionicons':
        return <Ionicons {...iconProps} />;
      case 'feather':
      default:
        return <Feather {...iconProps} />;
    }
  };

  return <View style={style}>{renderIcon()}</View>;
}

// -----------------------------------------------------------------------------
// Preset Islamic Icons
// -----------------------------------------------------------------------------

/**
 * Mosque icon - for prayer times
 */
export function MosqueIcon({ size = 'md', color }: Omit<IconProps, 'name' | 'set'>) {
  return <Icon name="mosque" set="material" size={size} color={color} />;
}

/**
 * Quran icon - for Quran section
 */
export function QuranIcon({ size = 'md', color }: Omit<IconProps, 'name' | 'set'>) {
  return <Icon name="book-open" set="feather" size={size} color={color} />;
}

/**
 * Prayer hands icon - for duas
 */
export function DuaIcon({ size = 'md', color }: Omit<IconProps, 'name' | 'set'>) {
  return <Icon name="hands-pray" set="material" size={size} color={color} />;
}

/**
 * Compass icon - for Qibla
 */
export function QiblaIcon({ size = 'md', color }: Omit<IconProps, 'name' | 'set'>) {
  return <Icon name="compass" set="feather" size={size} color={color} />;
}

/**
 * Tasbeeh/Counter icon
 */
export function TasbeehIcon({ size = 'md', color }: Omit<IconProps, 'name' | 'set'>) {
  return <Icon name="counter" set="material" size={size} color={color} />;
}

/**
 * Bookmark icon - for saved verses
 */
export function BookmarkIcon({ size = 'md', color }: Omit<IconProps, 'name' | 'set'>) {
  return <Icon name="bookmark" set="feather" size={size} color={color} />;
}
