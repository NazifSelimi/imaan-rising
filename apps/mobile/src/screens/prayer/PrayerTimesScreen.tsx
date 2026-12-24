/**
 * =============================================================================
 * IMAAN RISING - Prayer Times Screen
 * =============================================================================
 * 
 * Displays accurate prayer times for user's location with:
 * - Current/next prayer countdown
 * - All five daily prayers + sunrise
 * - Prayer tracker (completion status)
 * - Monthly calendar view
 * 
 * Prayer times are calculated using Aladhan API with region-specific
 * calculation methods for accuracy in Balkan/European regions.
 * 
 * LARAVEL BACKEND INTEGRATION:
 * - Prayer tracking syncs to: POST /api/prayer/track
 * - Monthly data endpoint: GET /api/prayer/monthly
 * 
 * =============================================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { usePrayerStore } from '../../stores/prayer.store';
import { useUserStore } from '../../stores/user.store';
import { useCountdown, useAppState } from '../../hooks';
import { PrayerService } from '../../services/prayer.service';
import {
  Typography,
  Card,
  Icon,
  MosqueIcon,
  Badge,
  LoadingSpinner,
  CircularProgress,
} from '../../components/ui';
import { PrayerTime, PrayerName } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface PrayerTimesScreenProps {
  navigation: any;
}

// -----------------------------------------------------------------------------
// Prayer Info
// -----------------------------------------------------------------------------

const PRAYER_INFO: Record<PrayerName, { icon: string }> = {
  Fajr: { icon: 'sunrise' },
  Sunrise: { icon: 'sun' },
  Dhuhr: { icon: 'sun' },
  Asr: { icon: 'sunset' },
  Maghrib: { icon: 'sunset' },
  Isha: { icon: 'moon' },
};

const PRAYER_TRANSLATION_KEYS: Record<PrayerName, string> = {
  Fajr: 'prayer.fajr',
  Sunrise: 'prayer.sunrise',
  Dhuhr: 'prayer.dhuhr',
  Asr: 'prayer.asr',
  Maghrib: 'prayer.maghrib',
  Isha: 'prayer.isha',
};

const parsePrayerTime = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const match = value.match(/(\d{1,2}):(\d{2})/);
  if (!match) {
    return null;
  }

  return {
    hours: Number(match[1]),
    minutes: Number(match[2]),
    totalMinutes: Number(match[1]) * 60 + Number(match[2]),
  };
};

const getPrayerTracked = (
  tracking: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  },
  prayer: PrayerName
) => {
  switch (prayer) {
    case 'Fajr':
      return tracking.fajr;
    case 'Dhuhr':
      return tracking.dhuhr;
    case 'Asr':
      return tracking.asr;
    case 'Maghrib':
      return tracking.maghrib;
    case 'Isha':
      return tracking.isha;
    case 'Sunrise':
      return false;
  }
};

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function PrayerTimesScreen({ navigation }: PrayerTimesScreenProps) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const appState = useAppState();
  const { settings } = useUserStore();
  const location = settings.location;
  const {
    todayPrayers,
    nextPrayer,
    currentPrayer,
    prayerTracking,
    streak,
    setTodayPrayers,
    setNextPrayer,
    setCurrentPrayer,
    togglePrayerComplete,
    getTodayStats,
  } = usePrayerStore();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Countdown to next prayer
  const nextPrayerTime = useMemo(() => {
    if (!nextPrayer || !todayPrayers) return null;
    const prayerTimeStr = todayPrayers[nextPrayer.toLowerCase() as keyof typeof todayPrayers];
    if (!prayerTimeStr) return null;

    const parsedTime = parsePrayerTime(prayerTimeStr as string);
    if (!parsedTime) {
      return null;
    }

    const prayerDate = new Date();
    prayerDate.setHours(parsedTime.hours, parsedTime.minutes, 0, 0);
    
    // If prayer time has passed, it's for tomorrow
    if (prayerDate < new Date()) {
      prayerDate.setDate(prayerDate.getDate() + 1);
    }
    
    return prayerDate;
  }, [nextPrayer, todayPrayers]);

  const countdown = useCountdown(nextPrayerTime);

  // Load prayer times on mount and when app becomes active
  useEffect(() => {
    loadPrayerTimes();
  }, [location?.latitude, location?.longitude, location?.calculationMethod, settings.prayerCalculationMethod]);

  useEffect(() => {
    if (appState === 'active') {
      // Refresh when app becomes active
      loadPrayerTimes();
    }
  }, [appState]);

  // Update current/next prayer every minute
  useEffect(() => {
    const interval = setInterval(() => {
      if (todayPrayers) {
        updateCurrentNextPrayer();
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [todayPrayers]);

  const loadPrayerTimes = async () => {
    try {
      setLoading(true);
      
      if (!location) {
        console.warn('[ImaanRising] No location set for prayer times');
        return;
      }

      const { latitude, longitude, calculationMethod, countryCode, country } = location;
      const effectiveMethod =
        calculationMethod ??
        settings.prayerCalculationMethod ??
        PrayerService.getMethodForCountry(countryCode || country || '');
      
      // Fetch today's prayer times
      const times = await PrayerService.getPrayerTimesByCoordinates(
        latitude,
        longitude,
        effectiveMethod
      );

      setTodayPrayers(times);
      updateCurrentNextPrayer(times);
    } catch (error) {
      console.error('[ImaanRising] Failed to load prayer times:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateCurrentNextPrayer = (prayers = todayPrayers) => {
    if (!prayers) return;

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeMinutes = currentHour * 60 + currentMinute;

    const prayerOrder: PrayerName[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    
    let current: PrayerName | null = null;
    let next: PrayerName | null = null;

    for (let i = 0; i < prayerOrder.length; i++) {
      const prayerName = prayerOrder[i];
      const prayerTimeStr = prayers[prayerName.toLowerCase() as keyof typeof prayers] as string;
      if (!prayerTimeStr) continue;

      const parsedTime = parsePrayerTime(prayerTimeStr);
      if (!parsedTime) continue;

      const prayerTimeMinutes = parsedTime.totalMinutes;

      if (currentTimeMinutes < prayerTimeMinutes) {
        next = prayerName;
        current = i > 0 ? prayerOrder[i - 1] : 'Isha'; // Previous prayer or Isha from yesterday
        break;
      }
    }

    // If we've passed Isha, next is Fajr tomorrow
    if (!next) {
      current = 'Isha';
      next = 'Fajr';
    }

    setCurrentPrayer(current);
    setNextPrayer(next);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPrayerTimes();
    setRefreshing(false);
  };

  const handlePrayerToggle = (prayerName: PrayerName) => {
    // Don't track Sunrise as it's not an obligatory prayer
    if (!canTogglePrayer(prayerName)) return;
    togglePrayerComplete(prayerName);
  };

  const getPrayerLabel = (prayerName: PrayerName) => t(PRAYER_TRANSLATION_KEYS[prayerName]);

  const getPrayerShortLabel = (prayerName: PrayerName) => {
    const label = getPrayerLabel(prayerName).trim();
    return label.slice(0, 3);
  };

  const canTogglePrayer = (prayerName: PrayerName) => {
    if (prayerName === 'Sunrise' || !todayPrayers) {
      return false;
    }

    const prayerKey = prayerName.toLowerCase() as keyof typeof todayPrayers;
    const parsedTime = parsePrayerTime(todayPrayers[prayerKey] as string);

    if (!parsedTime) {
      return false;
    }

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    return currentMinutes >= parsedTime.totalMinutes;
  };

  const todayStats = getTodayStats();
  const prayersCompleted = Object.values(todayStats).filter(Boolean).length;
  const totalPrayers = 5; // Excluding Sunrise

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Typography variant="body" color="muted" style={styles.loadingText}>
            {t('prayer.loadingTimes')}
          </Typography>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Typography variant="h2">{t('prayer.title')}</Typography>
            <Typography variant="bodySmall" color="muted">
              {location?.city}, {location?.country}
            </Typography>
            <Typography variant="caption" color="muted">
              {t('settings.calculationMethod')}: {location?.calculationMethod ?? settings.prayerCalculationMethod}
            </Typography>
          </View>
          <TouchableOpacity
            style={[styles.qiblaButton, { backgroundColor: colors.backgroundSecondary }]}
            onPress={() => navigation.navigate('Qibla')}
          >
            <Icon name="compass" size="md" color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Next Prayer Card */}
        <Card variant="elevated" padding="lg" style={styles.nextPrayerCard}>
          <View style={styles.nextPrayerContent}>
            {/* Mosque Icon */}
            <View style={[styles.mosqueIconContainer, { backgroundColor: colors.primary + '15' }]}>
              <MosqueIcon size="xl" color={colors.primary} />
            </View>

            {/* Next Prayer Info */}
            <View style={styles.nextPrayerInfo}>
              <Typography variant="caption" color="muted">
                {t('prayer.nextPrayer')}
              </Typography>
              <Typography variant="h2" style={{ color: colors.primary }}>
                {nextPrayer ? getPrayerLabel(nextPrayer) : ''}
              </Typography>
            </View>

            {/* Countdown */}
            <View style={styles.countdownContainer}>
              <Typography variant="h3" bold>
                {countdown.timeRemaining}
              </Typography>
              <Typography variant="caption" color="muted">
                {t('prayer.remaining', {
                  time: countdown.timeRemaining,
                  prayer: nextPrayer ?? '',
                })}
              </Typography>
            </View>
          </View>
        </Card>

        {/* Prayer Tracker */}
        <Card variant="default" padding="md" style={styles.trackerCard}>
          <View style={styles.trackerHeader}>
            <Typography variant="h4">{t('prayer.todayProgress')}</Typography>
            <View style={styles.streakBadge}>
              <Icon name="star" size="xs" color={colors.gold} />
              <Typography variant="caption" style={{ color: colors.gold }}>
                {t('prayer.tracker.streakDays', { count: streak })}
              </Typography>
            </View>
          </View>

          <View style={styles.trackerProgress}>
            <CircularProgress
              progress={(prayersCompleted / totalPrayers) * 100}
              size={80}
              strokeWidth={6}
              color={colors.success}
              showLabel={false}
            >
              <Typography variant="h4" color="success">
                {prayersCompleted}/{totalPrayers}
              </Typography>
            </CircularProgress>

            <View style={styles.trackerStats}>
              {(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as PrayerName[]).map((prayer) => (
                <TouchableOpacity
                  key={prayer}
                  onPress={() => handlePrayerToggle(prayer)}
                  style={[styles.trackerDot, !canTogglePrayer(prayer) && styles.trackerDotDisabled]}
                  disabled={!canTogglePrayer(prayer)}
                >
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: getPrayerTracked(todayStats, prayer)
                          ? colors.success
                          : colors.border,
                      },
                    ]}
                  />
                  <Typography variant="caption" color="muted">
                    {getPrayerShortLabel(prayer)}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Card>

        {/* All Prayer Times */}
        <View style={styles.prayerListHeader}>
          <Typography variant="h4">{t('prayer.todayTimes')}</Typography>
          <Typography variant="caption" color="muted">
            {new Date().toLocaleDateString()}
          </Typography>
        </View>

        <View style={styles.prayerList}>
          {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as PrayerName[]).map((prayerName) => {
            const time = todayPrayers?.[prayerName.toLowerCase() as keyof typeof todayPrayers] as string;
            const isCurrent = currentPrayer === prayerName;
            const isNext = nextPrayer === prayerName;
            const isCompleted = prayerName !== 'Sunrise' && getPrayerTracked(todayStats, prayerName);

            return (
              <PrayerTimeCard
                key={prayerName}
                name={prayerName}
                time={time}
                isCurrent={isCurrent}
                isNext={isNext}
                isCompleted={isCompleted}
                label={getPrayerLabel(prayerName)}
                isToggleEnabled={canTogglePrayer(prayerName)}
                onToggle={() => handlePrayerToggle(prayerName)}
                colors={colors}
              />
            );
          })}
        </View>

        {/* Monthly View Button */}
        <TouchableOpacity
          style={[styles.monthlyButton, { backgroundColor: colors.backgroundSecondary }]}
          onPress={() => navigation.navigate('PrayerCalendar')}
        >
          <Icon name="calendar" size="md" color={colors.primary} />
          <Typography variant="label" color="primary">
            {t('prayer.viewMonthly')}
          </Typography>
          <Icon name="chevron-right" size="sm" color={colors.primary} />
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

interface PrayerTimeCardProps {
  name: PrayerName;
  label: string;
  time: string;
  isCurrent: boolean;
  isNext: boolean;
  isCompleted: boolean;
  isToggleEnabled: boolean;
  onToggle: () => void;
  colors: any;
}

function PrayerTimeCard({
  name,
  label,
  time,
  isCurrent,
  isNext,
  isCompleted,
  isToggleEnabled,
  onToggle,
  colors,
}: PrayerTimeCardProps) {
  const info = PRAYER_INFO[name];
  const isSunrise = name === 'Sunrise';

  return (
    <TouchableOpacity
      onPress={onToggle}
      disabled={isSunrise || !isToggleEnabled}
      activeOpacity={0.7}
    >
      <Card
        variant={isNext ? 'highlight' : 'default'}
        padding="md"
        style={[
          styles.prayerCard,
          isCurrent && { borderLeftWidth: 3, borderLeftColor: colors.primary },
          !isSunrise && !isToggleEnabled && styles.prayerCardDisabled,
        ]}
      >
        <View style={styles.prayerCardContent}>
          {/* Icon */}
          <View
            style={[
              styles.prayerIcon,
              {
                backgroundColor: isNext
                  ? colors.primary + '20'
                  : colors.backgroundSecondary,
              },
            ]}
          >
            <Icon
              name={info.icon as any}
              set="feather"
              size="md"
              color={isNext ? colors.primary : colors.textSecondary}
            />
          </View>

          {/* Prayer Name */}
          <View style={styles.prayerInfo}>
            <Typography variant="h4">{label}</Typography>
          </View>

          {/* Time */}
          <Typography
            variant="h4"
            style={{ color: isNext ? colors.primary : colors.text }}
          >
            {time}
          </Typography>

          {/* Status */}
          {!isSunrise && (
            <View
              style={[
                styles.checkCircle,
                {
                  backgroundColor: isCompleted ? colors.success : 'transparent',
                  borderColor: isCompleted ? colors.success : colors.border,
                },
              ]}
            >
              {isCompleted && (
                <Icon name="check" size="xs" color="#FFFFFF" />
              )}
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
  },
  qiblaButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextPrayerCard: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  nextPrayerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mosqueIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextPrayerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  arabicPrayerName: {
    fontSize: 18,
    lineHeight: 28,
  },
  countdownContainer: {
    alignItems: 'flex-end',
  },
  trackerCard: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  trackerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trackerProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  trackerStats: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trackerDot: {
    alignItems: 'center',
    gap: 4,
  },
  trackerDotDisabled: {
    opacity: 0.45,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  prayerListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  prayerList: {
    paddingHorizontal: 20,
  },
  prayerCard: {
    marginBottom: 8,
  },
  prayerCardDisabled: {
    opacity: 0.6,
  },
  prayerCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  prayerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prayerInfo: {
    flex: 1,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthlyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
});
