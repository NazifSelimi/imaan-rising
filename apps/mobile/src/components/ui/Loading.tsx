/**
 * =============================================================================
 * IMAAN RISING - Loading Components
 * =============================================================================
 * 
 * Loading indicators and splash screens.
 * 
 * =============================================================================
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../contexts/theme.context';
import { Typography } from './Typography';

// -----------------------------------------------------------------------------
// Loading Spinner
// -----------------------------------------------------------------------------

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
}

export function LoadingSpinner({ size = 'large', color }: LoadingSpinnerProps) {
  const { colors } = useTheme();
  
  return (
    <ActivityIndicator
      size={size}
      color={color || colors.primary}
    />
  );
}

// -----------------------------------------------------------------------------
// Full Screen Loading
// -----------------------------------------------------------------------------

interface LoadingScreenProps {
  message?: string;
  showLogo?: boolean;
}

export function LoadingScreen({
  message = 'Loading...',
  showLogo = true,
}: LoadingScreenProps) {
  const { colors } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Pulse animation for logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        {showLogo && (
          <View style={styles.logoContainer}>
            {/* Islamic crescent moon logo */}
            <View style={[styles.logo, { borderColor: colors.primary }]}>
              <View
                style={[
                  styles.logoInner,
                  { backgroundColor: colors.background },
                ]}
              />
            </View>
          </View>
        )}
        
        <Typography variant="h3" color="primary" style={styles.appName}>
          ImaanRising
        </Typography>
        
        <View style={styles.spinnerContainer}>
          <LoadingSpinner />
        </View>
        
        {message && (
          <Typography variant="body" color="muted" style={styles.message}>
            {message}
          </Typography>
        )}
      </Animated.View>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Skeleton Loading
// -----------------------------------------------------------------------------

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
}

export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = 8,
}: SkeletonProps) {
  const { colors } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.border,
          opacity: pulseAnim,
        },
      ]}
    />
  );
}

// -----------------------------------------------------------------------------
// Content Loading Placeholder
// -----------------------------------------------------------------------------

export function ContentLoadingPlaceholder() {
  return (
    <View style={styles.contentPlaceholder}>
      <Skeleton width="60%" height={24} />
      <Skeleton width="100%" height={16} />
      <Skeleton width="100%" height={16} />
      <Skeleton width="80%" height={16} />
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 24,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 8,
  },
  logoInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  appName: {
    marginBottom: 32,
  },
  spinnerContainer: {
    marginBottom: 16,
  },
  message: {
    marginTop: 8,
  },
  skeleton: {
    marginBottom: 8,
  },
  contentPlaceholder: {
    padding: 16,
    gap: 12,
  },
});
