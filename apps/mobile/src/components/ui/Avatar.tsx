/**
 * =============================================================================
 * IMAAN RISING - Avatar Components
 * =============================================================================
 * 
 * Avatar components including gender-specific Muslim avatars.
 * These serve as the app's identity/guide character.
 * 
 * =============================================================================
 */

import React from 'react';
import { View, Image, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Circle, Path, G, Rect, Ellipse } from 'react-native-svg';
import { useTheme } from '../../contexts/theme.context';
import { Gender } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

interface AvatarProps {
  source?: { uri: string } | number;
  size?: AvatarSize;
  style?: ViewStyle;
}

interface GenderAvatarProps {
  gender: Gender;
  size?: AvatarSize;
  variant?: 'default' | 'happy' | 'greeting';
  style?: ViewStyle;
}

// -----------------------------------------------------------------------------
// Size Mapping
// -----------------------------------------------------------------------------

const sizeMap: Record<AvatarSize, number> = {
  xs: 32,
  sm: 40,
  md: 56,
  lg: 80,
  xl: 120,
  xxl: 160,
};

// -----------------------------------------------------------------------------
// Basic Avatar
// -----------------------------------------------------------------------------

export function Avatar({ source, size = 'md', style }: AvatarProps) {
  const { colors } = useTheme();
  const dimension = sizeMap[size];

  if (source) {
    return (
      <Image
        source={source}
        style={[
          styles.avatar,
          {
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
          },
          style,
        ]}
      />
    );
  }

  // Default placeholder
  return (
    <View
      style={[
        styles.avatar,
        styles.placeholder,
        {
          width: dimension,
          height: dimension,
          borderRadius: dimension / 2,
          backgroundColor: colors.backgroundSecondary,
        },
        style,
      ]}
    >
      <Svg width={dimension * 0.6} height={dimension * 0.6} viewBox="0 0 24 24">
        <Circle cx="12" cy="8" r="4" fill={colors.textMuted} />
        <Path
          d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
          fill={colors.textMuted}
        />
      </Svg>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Gender-Specific Muslim Avatar
// -----------------------------------------------------------------------------

/**
 * Gender-specific avatar showing a Muslim guide character
 * - Male: Shows a man with kufi (prayer cap) and beard
 * - Female: Shows a woman with hijab
 * 
 * These avatars serve as the app's friendly guide/companion
 */
export function GenderAvatar({
  gender,
  size = 'lg',
  variant = 'default',
  style,
}: GenderAvatarProps) {
  const { colors, isDark } = useTheme();
  const dimension = sizeMap[size];

  // Color palette for avatars
  const skinTone = '#D4A574';
  const skinToneDark = '#C49464';
  const maleClothes = colors.primary;
  const femaleHijab = colors.primary;
  const beardColor = isDark ? '#3A3A3A' : '#2D2D2D';

  if (gender === 'male') {
    return (
      <View style={[{ width: dimension, height: dimension }, style]}>
        <Svg width={dimension} height={dimension} viewBox="0 0 100 100">
          {/* Background circle */}
          <Circle cx="50" cy="50" r="48" fill={colors.backgroundSecondary} />
          
          {/* Body/Shoulders */}
          <Ellipse cx="50" cy="95" rx="35" ry="25" fill={maleClothes} />
          
          {/* Neck */}
          <Rect x="42" y="58" width="16" height="12" fill={skinTone} />
          
          {/* Face */}
          <Ellipse cx="50" cy="42" rx="22" ry="24" fill={skinTone} />
          
          {/* Kufi (Prayer cap) */}
          <Path
            d="M28 32 Q50 12 72 32 L72 28 Q50 8 28 28 Z"
            fill={isDark ? '#4A4A4A' : '#2D2D2D'}
          />
          <Ellipse cx="50" cy="30" rx="24" ry="8" fill={isDark ? '#4A4A4A' : '#2D2D2D'} />
          
          {/* Eyes */}
          <Ellipse cx="40" cy="42" rx="3" ry="2.5" fill={isDark ? '#2D2D2D' : '#1A1A1A'} />
          <Ellipse cx="60" cy="42" rx="3" ry="2.5" fill={isDark ? '#2D2D2D' : '#1A1A1A'} />
          
          {/* Eyebrows */}
          <Path d="M35 37 Q40 35 45 37" stroke={beardColor} strokeWidth="2" fill="none" />
          <Path d="M55 37 Q60 35 65 37" stroke={beardColor} strokeWidth="2" fill="none" />
          
          {/* Nose */}
          <Path d="M50 44 L50 50" stroke={skinToneDark} strokeWidth="1.5" fill="none" />
          
          {/* Beard */}
          <Path
            d="M32 50 Q32 72 50 72 Q68 72 68 50 Q68 58 50 60 Q32 58 32 50"
            fill={beardColor}
          />
          
          {/* Smile - varies by variant */}
          {variant === 'happy' ? (
            <Path d="M42 54 Q50 62 58 54" stroke={skinToneDark} strokeWidth="2" fill="none" />
          ) : variant === 'greeting' ? (
            <Ellipse cx="50" cy="56" rx="6" ry="4" fill={isDark ? '#2D2D2D' : '#1A1A1A'} />
          ) : (
            <Path d="M44 55 Q50 58 56 55" stroke={skinToneDark} strokeWidth="1.5" fill="none" />
          )}
        </Svg>
      </View>
    );
  }

  // Female avatar with hijab
  return (
    <View style={[{ width: dimension, height: dimension }, style]}>
      <Svg width={dimension} height={dimension} viewBox="0 0 100 100">
        {/* Background circle */}
        <Circle cx="50" cy="50" r="48" fill={colors.backgroundSecondary} />
        
        {/* Hijab - outer layer */}
        <Path
          d="M15 55 Q15 20 50 15 Q85 20 85 55 L85 95 L15 95 Z"
          fill={femaleHijab}
        />
        
        {/* Hijab - inner circle around face */}
        <Ellipse cx="50" cy="48" rx="28" ry="30" fill={femaleHijab} />
        
        {/* Face */}
        <Ellipse cx="50" cy="48" rx="20" ry="22" fill={skinTone} />
        
        {/* Hijab fold detail */}
        <Path
          d="M30 48 Q28 65 35 80"
          stroke={colors.primaryDark}
          strokeWidth="2"
          fill="none"
        />
        
        {/* Eyes */}
        <G>
          <Ellipse cx="42" cy="46" rx="3.5" ry="3" fill="white" />
          <Ellipse cx="42" cy="46" rx="2" ry="2" fill={isDark ? '#2D2D2D' : '#1A1A1A'} />
          <Circle cx="41" cy="45" r="0.8" fill="white" />
        </G>
        <G>
          <Ellipse cx="58" cy="46" rx="3.5" ry="3" fill="white" />
          <Ellipse cx="58" cy="46" rx="2" ry="2" fill={isDark ? '#2D2D2D' : '#1A1A1A'} />
          <Circle cx="57" cy="45" r="0.8" fill="white" />
        </G>
        
        {/* Eyebrows */}
        <Path d="M37 41 Q42 39 47 41" stroke={isDark ? '#3A3A3A' : '#2D2D2D'} strokeWidth="1.5" fill="none" />
        <Path d="M53 41 Q58 39 63 41" stroke={isDark ? '#3A3A3A' : '#2D2D2D'} strokeWidth="1.5" fill="none" />
        
        {/* Nose */}
        <Path d="M50 48 L50 53" stroke={skinToneDark} strokeWidth="1" fill="none" />
        
        {/* Lips */}
        <Ellipse cx="50" cy="58" rx="5" ry="2" fill="#D4857A" />
        
        {/* Smile - varies by variant */}
        {variant === 'happy' && (
          <Path d="M44 60 Q50 65 56 60" stroke={skinToneDark} strokeWidth="1" fill="none" />
        )}
        
        {/* Blush */}
        <Ellipse cx="36" cy="54" rx="4" ry="2.5" fill="#E8B4A8" opacity="0.5" />
        <Ellipse cx="64" cy="54" rx="4" ry="2.5" fill="#E8B4A8" opacity="0.5" />
      </Svg>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
