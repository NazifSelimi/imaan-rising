/**
 * =============================================================================
 * IMAAN RISING - Progress Components
 * =============================================================================
 * 
 * Progress indicators for Quran reading progress, prayer completion, etc.
 * 
 * =============================================================================
 */

import React from 'react';
import { View, StyleSheet, ViewStyle, Animated } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useTheme } from '../../contexts/theme.context';
import { Typography } from './Typography';

// -----------------------------------------------------------------------------
// Progress Bar
// -----------------------------------------------------------------------------

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  style?: ViewStyle;
}

export function ProgressBar({
  progress,
  height = 8,
  color,
  backgroundColor,
  showLabel = false,
  style,
}: ProgressBarProps) {
  const { colors } = useTheme();
  
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const fillColor = color || colors.primary;
  const bgColor = backgroundColor || colors.border;

  return (
    <View style={style}>
      <View
        style={[
          styles.progressBarContainer,
          { height, backgroundColor: bgColor },
        ]}
      >
        <View
          style={[
            styles.progressBarFill,
            {
              width: `${clampedProgress}%`,
              backgroundColor: fillColor,
              height,
            },
          ]}
        />
      </View>
      {showLabel && (
        <Typography variant="caption" color="muted" style={styles.progressLabel}>
          {Math.round(clampedProgress)}%
        </Typography>
      )}
    </View>
  );
}

// -----------------------------------------------------------------------------
// Circular Progress
// -----------------------------------------------------------------------------

interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  labelText?: string;
  children?: React.ReactNode;
}

export function CircularProgress({
  progress,
  size = 100,
  strokeWidth = 8,
  color,
  backgroundColor,
  showLabel = true,
  labelText,
  children,
}: CircularProgressProps) {
  const { colors } = useTheme();
  
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const fillColor = color || colors.primary;
  const bgColor = backgroundColor || colors.border;
  
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;
  
  const center = size / 2;

  return (
    <View style={[styles.circularContainer, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          {/* Background circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={bgColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={fillColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </G>
      </Svg>
      
      {/* Center content */}
      <View style={styles.circularContent}>
        {children ? (
          children
        ) : showLabel ? (
          <Typography variant="h3" color="primary" bold>
            {labelText || `${Math.round(clampedProgress)}%`}
          </Typography>
        ) : null}
      </View>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Hasanat Progress (Special Islamic progress indicator)
// -----------------------------------------------------------------------------

interface HasanatProgressProps {
  hasanat: number;
  dailyGoal: number;
  style?: ViewStyle;
}

/**
 * Special progress component showing hasanat (good deeds) earned
 * Displays as a circular progress with hasanat count
 */
export function HasanatProgress({
  hasanat,
  dailyGoal,
  style,
}: HasanatProgressProps) {
  const { colors } = useTheme();
  const progress = Math.min(100, (hasanat / dailyGoal) * 100);

  return (
    <View style={[styles.hasanatContainer, style]}>
      <CircularProgress
        progress={progress}
        size={120}
        strokeWidth={10}
        color={colors.gold}
        showLabel={false}
      >
        <View style={styles.hasanatContent}>
          <Typography variant="h2" color="gold" bold>
            {hasanat.toLocaleString()}
          </Typography>
          <Typography variant="caption" color="muted">
            hasanat
          </Typography>
        </View>
      </CircularProgress>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  progressBarContainer: {
    width: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    borderRadius: 999,
  },
  progressLabel: {
    marginTop: 4,
    textAlign: 'right',
  },
  circularContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circularContent: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hasanatContainer: {
    alignItems: 'center',
  },
  hasanatContent: {
    alignItems: 'center',
  },
});
