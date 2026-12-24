/**
 * =============================================================================
 * IMAAN RISING - Qibla Finder Screen
 * =============================================================================
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import { useTheme } from '../../contexts/theme.context';
import { useUserStore } from '../../stores/user.store';
import { Card, Icon, LoadingSpinner, Typography } from '../../components/ui';

interface QiblaScreenProps {
  navigation: any;
}

const KAABA_COORDINATES = {
  latitude: 21.4225,
  longitude: 39.8262,
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ARROW_SIZE = Math.min(SCREEN_WIDTH - 88, 290);

export function QiblaScreen({ navigation }: QiblaScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const location = useUserStore((state) => state.settings.location ?? state.preferences.location);

  const [heading, setHeading] = useState(0);
  const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
  const [currentCoordinates, setCurrentCoordinates] = useState<{ latitude: number; longitude: number } | null>(
    location
      ? { latitude: location.latitude, longitude: location.longitude }
      : null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<'low' | 'medium' | 'high'>('low');

  const arrowRotationAnim = useRef(new Animated.Value(0)).current;
  const foundPulseAnim = useRef(new Animated.Value(1)).current;
  const headingSubscription = useRef<{ remove: () => void } | null>(null);
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    void initializeQibla();

    return () => {
      headingSubscription.current?.remove();
      pulseLoop.current?.stop();
    };
  }, []);

  const relativeRotation = useMemo(() => {
    if (qiblaDirection === null) {
      return 0;
    }

    return ((qiblaDirection - heading + 540) % 360) - 180;
  }, [heading, qiblaDirection]);

  const isPointingToQibla = Math.abs(relativeRotation) <= 5;

  useEffect(() => {
    Animated.spring(arrowRotationAnim, {
      toValue: relativeRotation,
      friction: 7,
      tension: 70,
      useNativeDriver: true,
    }).start();
  }, [arrowRotationAnim, relativeRotation]);

  useEffect(() => {
    if (isPointingToQibla) {
      pulseLoop.current?.stop();
      pulseLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(foundPulseAnim, {
            toValue: 1.08,
            duration: 520,
            useNativeDriver: true,
          }),
          Animated.timing(foundPulseAnim, {
            toValue: 1,
            duration: 520,
            useNativeDriver: true,
          }),
        ])
      );
      pulseLoop.current.start();
      return;
    }

    pulseLoop.current?.stop();
    foundPulseAnim.setValue(1);
  }, [foundPulseAnim, isPointingToQibla]);

  const initializeQibla = async () => {
    try {
      setLoading(true);
      setError(null);

      let resolvedCoordinates = currentCoordinates;

      if (!resolvedCoordinates) {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError(t('qibla.locationPermissionDenied'));
          setLoading(false);
          return;
        }

        const deviceLocation = await Location.getCurrentPositionAsync();
        resolvedCoordinates = {
          latitude: deviceLocation.coords.latitude,
          longitude: deviceLocation.coords.longitude,
        };
        setCurrentCoordinates(resolvedCoordinates);
      }

      const direction = calculateQiblaDirection(
        resolvedCoordinates.latitude,
        resolvedCoordinates.longitude
      );
      setQiblaDirection(direction);

      const initialHeading = await Location.getHeadingAsync();
      setHeading(resolveHeading(initialHeading));
      setAccuracy(mapHeadingAccuracy(initialHeading.accuracy));

      headingSubscription.current?.remove();
      headingSubscription.current = await Location.watchHeadingAsync((headingUpdate) => {
        setHeading(resolveHeading(headingUpdate));
        setAccuracy(mapHeadingAccuracy(headingUpdate.accuracy));
      });

      setLoading(false);
    } catch (err) {
      console.error('[ImaanRising] Qibla initialization error:', err);
      setError(
        err instanceof Error && /heading|compass|magnetometer/i.test(err.message)
          ? t('qibla.magnetometerUnavailable')
          : t('qibla.initError')
      );
      setLoading(false);
    }
  };

  const arrowRotation = arrowRotationAnim.interpolate({
    inputRange: [-180, 180],
    outputRange: ['-180deg', '180deg'],
  });

  if (loading) {
    return (
      <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Typography variant="body" color="muted" style={styles.loadingText}>
            {t('prayer.qibla.calibrate')}
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>
        <Typography variant="h3">{t('prayer.qibla.title')}</Typography>
        <View style={styles.placeholder} />
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size="xl" color={colors.error} />
          <Typography variant="body" color="error" center style={styles.errorText}>
            {error}
          </Typography>
          <TouchableOpacity
            onPress={() => {
              void initializeQibla();
            }}
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
          >
            <Typography variant="label" style={{ color: '#FFFFFF' }}>
              {t('common.retry')}
            </Typography>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          <Card variant="default" padding="md" style={styles.infoCard}>
            <View style={styles.infoRow}>
                <View>
                  <Typography variant="caption" color="muted">
                    {t('qibla.direction')}
                </Typography>
                <Typography variant="h4">
                  {qiblaDirection?.toFixed(0)}°
                </Typography>
              </View>
              <View style={styles.infoRight}>
                <Typography variant="caption" color="muted">
                  {t('qibla.distanceToKaaba')}
                </Typography>
                <Typography variant="h4">
                  {calculateDistance(
                    currentCoordinates?.latitude ?? 0,
                    currentCoordinates?.longitude ?? 0
                  ).toLocaleString()} km
                </Typography>
              </View>
            </View>
          </Card>

          <View style={styles.arrowStage}>
            <Animated.View
              style={[
                styles.foundRing,
                {
                  borderColor: colors.success,
                  opacity: isPointingToQibla ? 0.26 : 0,
                  transform: [{ scale: foundPulseAnim }],
                },
              ]}
            />

            <View
              style={[
                styles.arrowCircle,
                {
                  width: ARROW_SIZE,
                  height: ARROW_SIZE,
                  borderRadius: ARROW_SIZE / 2,
                  backgroundColor: colors.card,
                  borderColor: isPointingToQibla ? colors.success : colors.border,
                },
              ]}
            >
              <Animated.View style={{ transform: [{ rotate: arrowRotation }] }}>
                <View style={styles.arrowMarker}>
                  <View
                    style={[
                      styles.arrowHead,
                      { borderBottomColor: isPointingToQibla ? colors.success : colors.primary },
                    ]}
                  />
                  <View
                    style={[
                      styles.arrowTail,
                      { backgroundColor: isPointingToQibla ? colors.success : colors.primary },
                    ]}
                  />
                </View>
              </Animated.View>

              <View
                style={[
                  styles.centerMarker,
                  {
                    backgroundColor: isPointingToQibla ? colors.success : colors.gold,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.statusContainer}>
            {isPointingToQibla ? (
              <>
                <View style={[styles.statusIcon, { backgroundColor: colors.success + '18' }]}>
                  <Icon name="check-circle" size="lg" color={colors.success} />
                </View>
                <Typography variant="h4" color="success">
                  {t('prayer.qibla.facing')}
                </Typography>
                <Typography variant="bodySmall" color="muted" center>
                  {t('qibla.kaaba')}
                </Typography>
              </>
            ) : (
              <>
                <Typography variant="body" center>
                  {t('prayer.qibla.notFacing')}
                </Typography>
                <Typography variant="caption" color="muted" center style={styles.offsetText}>
                  {Math.abs(Math.round(relativeRotation))}° • {Math.round(heading)}°
                </Typography>
              </>
            )}
          </View>

          {accuracy === 'low' && (
            <Card variant="outlined" padding="sm" style={styles.tipCard}>
              <View style={styles.tipRow}>
                <Icon name="info" size="sm" color={colors.primary} />
                <Typography variant="caption" color="muted" style={styles.tipText}>
                  {t('qibla.calibrationTip')}
                </Typography>
              </View>
            </Card>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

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

const resolveHeading = (heading: { trueHeading: number; magHeading: number }) => {
  if (heading.trueHeading >= 0) {
    return heading.trueHeading;
  }

  return heading.magHeading;
};

const mapHeadingAccuracy = (accuracy: number) => {
  if (accuracy >= 3) {
    return 'high' as const;
  }

  if (accuracy >= 2) {
    return 'medium' as const;
  }

  if (accuracy >= 1) {
    return 'low' as const;
  }

  return 'low' as const;
};

const toRadians = (degrees: number): number => degrees * (Math.PI / 180);
const toDegrees = (radians: number): number => radians * (180 / Math.PI);

function calculateDistance(lat: number, lng: number): number {
  const R = 6371;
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
    width: 40,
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
    paddingHorizontal: 32,
  },
  errorText: {
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  infoCard: {
    borderRadius: 18,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoRight: {
    alignItems: 'flex-end',
  },
  arrowStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    marginBottom: 28,
  },
  foundRing: {
    position: 'absolute',
    width: ARROW_SIZE + 26,
    height: ARROW_SIZE + 26,
    borderRadius: (ARROW_SIZE + 26) / 2,
    borderWidth: 16,
  },
  arrowCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  arrowMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowHead: {
    width: 0,
    height: 0,
    borderLeftWidth: 26,
    borderRightWidth: 26,
    borderBottomWidth: 84,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginBottom: -8,
  },
  arrowTail: {
    width: 16,
    height: 96,
    borderRadius: 8,
  },
  centerMarker: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  statusContainer: {
    alignItems: 'center',
    minHeight: 88,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  statusIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  offsetText: {
    marginTop: 6,
  },
  tipCard: {
    borderRadius: 14,
    marginTop: 16,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tipText: {
    flex: 1,
  },
});
