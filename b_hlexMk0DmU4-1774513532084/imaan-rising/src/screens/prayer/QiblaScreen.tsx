/**
 * =============================================================================
 * IMAAN RISING - Qibla Compass Screen
 * =============================================================================
 * 
 * Interactive compass to find Qibla direction (towards Kaaba in Mecca).
 * Uses device magnetometer and location to calculate accurate direction.
 * 
 * =============================================================================
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import Svg, { Circle, Path, G, Line, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../contexts/theme.context';
import { useUserStore } from '../../stores/user.store';
import { Typography, Icon, Card, LoadingSpinner } from '../../components/ui';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface QiblaScreenProps {
  navigation: any;
}

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const KAABA_COORDINATES = {
  latitude: 21.4225,
  longitude: 39.8262,
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COMPASS_SIZE = SCREEN_WIDTH - 80;

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function QiblaScreen({ navigation }: QiblaScreenProps) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { preferences } = useUserStore();

  const [magnetometerData, setMagnetometerData] = useState({ x: 0, y: 0, z: 0 });
  const [heading, setHeading] = useState(0);
  const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<'low' | 'medium' | 'high'>('low');

  const rotationAnim = useRef(new Animated.Value(0)).current;
  const subscription = useRef<any>(null);

  useEffect(() => {
    initializeQibla();
    return () => {
      if (subscription.current) {
        subscription.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    // Animate compass rotation
    Animated.timing(rotationAnim, {
      toValue: -heading,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [heading]);

  const initializeQibla = async () => {
    try {
      setLoading(true);
      setError(null);

      // Calculate Qibla direction from user's location
      if (preferences.location) {
        const qibla = calculateQiblaDirection(
          preferences.location.latitude,
          preferences.location.longitude
        );
        setQiblaDirection(qibla);
      } else {
        // Try to get current location
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError(t('qibla.locationPermissionDenied'));
          setLoading(false);
          return;
        }

        const location = await Location.getCurrentPositionAsync();
        const qibla = calculateQiblaDirection(
          location.coords.latitude,
          location.coords.longitude
        );
        setQiblaDirection(qibla);
      }

      // Start magnetometer
      const isAvailable = await Magnetometer.isAvailableAsync();
      if (!isAvailable) {
        setError(t('qibla.magnetometerUnavailable'));
        setLoading(false);
        return;
      }

      Magnetometer.setUpdateInterval(100);
      subscription.current = Magnetometer.addListener((data) => {
        setMagnetometerData(data);
        const angle = calculateHeading(data);
        setHeading(angle);
        updateAccuracy(data);
      });

      setLoading(false);
    } catch (err) {
      console.error('[ImaanRising] Qibla initialization error:', err);
      setError(t('qibla.initError'));
      setLoading(false);
    }
  };

  /**
   * Calculate Qibla direction using the spherical law of cosines
   * Returns bearing in degrees from North
   */
  const calculateQiblaDirection = (lat: number, lng: number): number => {
    const lat1 = toRadians(lat);
    const lat2 = toRadians(KAABA_COORDINATES.latitude);
    const deltaLng = toRadians(KAABA_COORDINATES.longitude - lng);

    const y = Math.sin(deltaLng);
    const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(deltaLng);

    let bearing = Math.atan2(y, x);
    bearing = toDegrees(bearing);
    bearing = (bearing + 360) % 360;

    return bearing;
  };

  /**
   * Calculate heading from magnetometer data
   */
  const calculateHeading = (data: { x: number; y: number; z: number }): number => {
    let angle = Math.atan2(data.y, data.x);
    angle = toDegrees(angle);
    angle = (angle + 360) % 360;
    return angle;
  };

  /**
   * Update accuracy indicator based on magnetic field strength
   */
  const updateAccuracy = (data: { x: number; y: number; z: number }) => {
    const magnitude = Math.sqrt(data.x ** 2 + data.y ** 2 + data.z ** 2);
    if (magnitude < 25) {
      setAccuracy('low');
    } else if (magnitude < 45) {
      setAccuracy('medium');
    } else {
      setAccuracy('high');
    }
  };

  const toRadians = (degrees: number): number => degrees * (Math.PI / 180);
  const toDegrees = (radians: number): number => radians * (180 / Math.PI);

  // Calculate if pointing towards Qibla (within 5 degrees)
  const qiblaOffset = qiblaDirection !== null ? (heading - qiblaDirection + 360) % 360 : null;
  const isPointingToQibla =
    qiblaOffset !== null && (qiblaOffset < 5 || qiblaOffset > 355);

  const rotation = rotationAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Typography variant="body" color="muted" style={styles.loadingText}>
            {t('qibla.calibrating')}
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h3">{t('qibla.title')}</Typography>
        <View style={styles.placeholder} />
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size="xl" color={colors.error} />
          <Typography variant="body" color="error" center style={styles.errorText}>
            {error}
          </Typography>
          <TouchableOpacity
            onPress={initializeQibla}
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
          >
            <Typography variant="label" style={{ color: '#FFFFFF' }}>
              {t('common.retry')}
            </Typography>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          {/* Kaaba Info */}
          <Card variant="default" padding="md" style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View>
                <Typography variant="caption" color="muted">
                  {t('qibla.distanceToKaaba')}
                </Typography>
                <Typography variant="h4">
                  {calculateDistance(
                    preferences.location?.latitude || 0,
                    preferences.location?.longitude || 0
                  ).toLocaleString()}{' '}
                  km
                </Typography>
              </View>
              <View style={styles.infoRight}>
                <Typography variant="caption" color="muted">
                  {t('qibla.direction')}
                </Typography>
                <Typography variant="h4">
                  {qiblaDirection?.toFixed(1)}°
                </Typography>
              </View>
            </View>
          </Card>

          {/* Compass */}
          <View style={styles.compassContainer}>
            {/* Qibla Indicator (fixed) */}
            <View
              style={[
                styles.qiblaIndicator,
                {
                  transform: [
                    { rotate: `${qiblaDirection || 0}deg` },
                    { translateY: -(COMPASS_SIZE / 2 + 30) },
                  ],
                },
              ]}
            >
              <View style={[styles.qiblaArrow, { backgroundColor: colors.gold }]}>
                <Typography variant="caption" style={{ color: isDark ? '#1A1A1A' : '#FFFFFF' }}>
                  {t('qibla.kaaba')}
                </Typography>
              </View>
            </View>

            {/* Rotating Compass */}
            <Animated.View
              style={[
                styles.compass,
                { transform: [{ rotate: rotation }] },
              ]}
            >
              <Svg width={COMPASS_SIZE} height={COMPASS_SIZE} viewBox="0 0 300 300">
                {/* Outer ring */}
                <Circle
                  cx="150"
                  cy="150"
                  r="145"
                  fill="none"
                  stroke={colors.border}
                  strokeWidth="2"
                />

                {/* Inner circle */}
                <Circle
                  cx="150"
                  cy="150"
                  r="120"
                  fill={colors.card}
                  stroke={colors.border}
                  strokeWidth="1"
                />

                {/* Cardinal directions */}
                <G>
                  {/* N */}
                  <SvgText
                    x="150"
                    y="50"
                    fill={colors.primary}
                    fontSize="24"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    N
                  </SvgText>
                  {/* E */}
                  <SvgText
                    x="250"
                    y="155"
                    fill={colors.textSecondary}
                    fontSize="18"
                    textAnchor="middle"
                  >
                    E
                  </SvgText>
                  {/* S */}
                  <SvgText
                    x="150"
                    y="265"
                    fill={colors.textSecondary}
                    fontSize="18"
                    textAnchor="middle"
                  >
                    S
                  </SvgText>
                  {/* W */}
                  <SvgText
                    x="50"
                    y="155"
                    fill={colors.textSecondary}
                    fontSize="18"
                    textAnchor="middle"
                  >
                    W
                  </SvgText>
                </G>

                {/* Tick marks */}
                {Array.from({ length: 72 }, (_, i) => {
                  const angle = i * 5;
                  const isMajor = angle % 30 === 0;
                  const length = isMajor ? 15 : 8;
                  const x1 = 150 + 125 * Math.sin((angle * Math.PI) / 180);
                  const y1 = 150 - 125 * Math.cos((angle * Math.PI) / 180);
                  const x2 = 150 + (125 - length) * Math.sin((angle * Math.PI) / 180);
                  const y2 = 150 - (125 - length) * Math.cos((angle * Math.PI) / 180);
                  
                  return (
                    <Line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={colors.border}
                      strokeWidth={isMajor ? 2 : 1}
                    />
                  );
                })}

                {/* North arrow */}
                <Path
                  d="M150 60 L145 80 L150 75 L155 80 Z"
                  fill={colors.error}
                />
              </Svg>
            </Animated.View>

            {/* Center device indicator */}
            <View style={styles.centerIndicator}>
              <View
                style={[
                  styles.centerDot,
                  {
                    backgroundColor: isPointingToQibla
                      ? colors.success
                      : colors.primary,
                  },
                ]}
              />
              <View
                style={[
                  styles.devicePointer,
                  {
                    borderTopColor: isPointingToQibla
                      ? colors.success
                      : colors.primary,
                  },
                ]}
              />
            </View>
          </View>

          {/* Status */}
          <View style={styles.statusContainer}>
            {isPointingToQibla ? (
              <>
                <View style={[styles.statusIcon, { backgroundColor: colors.success + '20' }]}>
                  <Icon name="check-circle" size="lg" color={colors.success} />
                </View>
                <Typography variant="h4" color="success">
                  {t('qibla.facingQibla')}
                </Typography>
              </>
            ) : (
              <>
                <Typography variant="body" color="muted">
                  {t('qibla.rotateDevice')}
                </Typography>
                <Typography variant="caption" color="muted">
                  {Math.round(heading)}° / {t('qibla.qiblaAt')} {qiblaDirection?.toFixed(0)}°
                </Typography>
              </>
            )}
          </View>

          {/* Accuracy Indicator */}
          <View style={styles.accuracyContainer}>
            <Typography variant="caption" color="muted">
              {t('qibla.accuracy')}:
            </Typography>
            <View style={styles.accuracyDots}>
              <View
                style={[
                  styles.accuracyDot,
                  { backgroundColor: accuracy !== 'low' ? colors.success : colors.border },
                ]}
              />
              <View
                style={[
                  styles.accuracyDot,
                  { backgroundColor: accuracy === 'high' ? colors.success : colors.border },
                ]}
              />
              <View
                style={[
                  styles.accuracyDot,
                  { backgroundColor: accuracy === 'high' ? colors.success : colors.border },
                ]}
              />
            </View>
            <Typography variant="caption" color={accuracy === 'high' ? 'success' : 'muted'}>
              {accuracy === 'high'
                ? t('qibla.highAccuracy')
                : accuracy === 'medium'
                ? t('qibla.mediumAccuracy')
                : t('qibla.lowAccuracy')}
            </Typography>
          </View>

          {accuracy === 'low' && (
            <Card variant="outlined" padding="sm" style={styles.calibrationTip}>
              <Icon name="info" size="sm" color={colors.warning} />
              <Typography variant="caption" color="muted" style={styles.tipText}>
                {t('qibla.calibrationTip')}
              </Typography>
            </Card>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

/**
 * Calculate distance to Kaaba in kilometers
 */
function calculateDistance(lat: number, lng: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((KAABA_COORDINATES.latitude - lat) * Math.PI) / 180;
  const dLon = ((KAABA_COORDINATES.longitude - lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat * Math.PI) / 180) *
      Math.cos((KAABA_COORDINATES.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  placeholder: {
    width: 44,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  infoCard: {
    width: '100%',
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoRight: {
    alignItems: 'flex-end',
  },
  compassContainer: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 24,
  },
  qiblaIndicator: {
    position: 'absolute',
    zIndex: 10,
  },
  qiblaArrow: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  compass: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
  },
  centerIndicator: {
    position: 'absolute',
    alignItems: 'center',
  },
  centerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  devicePointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 30,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -8,
  },
  statusContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  statusIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  accuracyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
  },
  accuracyDots: {
    flexDirection: 'row',
    gap: 4,
  },
  accuracyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  calibrationTip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    marginHorizontal: 20,
  },
  tipText: {
    flex: 1,
  },
});
