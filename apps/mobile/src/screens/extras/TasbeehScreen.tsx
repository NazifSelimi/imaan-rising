/**
 * =============================================================================
 * IMAAN RISING - Tasbeeh Counter Screen
 * =============================================================================
 * 
 * Interactive dhikr/tasbeeh counter with:
 * - Multiple preset dhikr phrases
 * - Haptic feedback on tap
 * - Progress tracking
 * - Session history
 * - Statistics
 * 
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Vibration,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useTasbeehStore } from '../../stores/tasbeeh.store';
import { useUserStore } from '../../stores/user.store';
import {
  Typography,
  Card,
  Icon,
  Badge,
  Button,
  CircularProgress,
  ContentNotice,
} from '../../components/ui';
import { getTasbeehPresets } from '../../constants';

const { width } = Dimensions.get('window');
const COUNTER_SIZE = Math.min(width - 80, 280);

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface TasbeehScreenProps {
  navigation: any;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function TasbeehScreen({ navigation }: TasbeehScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings } = useUserStore();
  const presets = React.useMemo(() => getTasbeehPresets(settings.language), [settings.language]);
  
  const {
    currentDhikrId,
    currentCount,
    targetCount,
    stats,
    startSession,
    incrementCount,
    resetCount,
    completeSession,
    setTargetCount,
    getTodayCount,
  } = useTasbeehStore();

  const [selectedPreset, setSelectedPreset] = useState(presets[0]);
  const [showPresets, setShowPresets] = useState(false);
  
  // Animation
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const updatedPreset = presets.find((preset) => preset.id === selectedPreset.id) ?? presets[0];
    setSelectedPreset(updatedPreset);
  }, [presets, selectedPreset.id]);

  useEffect(() => {
    // Start pulse animation when close to target
    if (currentCount > 0 && currentCount >= targetCount - 3) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [currentCount, targetCount]);

  const handleCounterPress = useCallback(() => {
    // Start session if not active
    if (!currentDhikrId) {
      startSession(selectedPreset.id, selectedPreset.targetCount);
    }
    
    incrementCount();
    
    // Haptic feedback
    if (Platform.OS === 'ios') {
      // Use light haptic for iOS
      Vibration.vibrate(10);
    } else {
      Vibration.vibrate(15);
    }
    
    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Special feedback at milestones
    if ((currentCount + 1) % 33 === 0 || currentCount + 1 === targetCount) {
      Vibration.vibrate([0, 50, 50, 50]);
    }
  }, [currentDhikrId, currentCount, targetCount, selectedPreset]);

  const handleReset = () => {
    resetCount();
  };

  const handleComplete = () => {
    completeSession();
  };

  const handlePresetSelect = (preset: typeof presets[number]) => {
    if (currentCount > 0) {
      completeSession();
    }
    setSelectedPreset(preset);
    setTargetCount(preset.targetCount);
    setShowPresets(false);
  };

  const progress = targetCount > 0 ? (currentCount / targetCount) * 100 : 0;
  const todayCount = getTodayCount();

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>
        
        <Typography variant="h3">{t('tasbeeh.title')}</Typography>
        
        <TouchableOpacity
          onPress={() => navigation.navigate('TasbeehHistory')}
          style={styles.historyButton}
        >
          <Icon name="clock" size="md" color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <Card variant="muted" padding="sm" style={styles.statCard}>
            <Typography variant="h4" color="primary">
              {stats.totalCounts.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="muted">
              {t('tasbeeh.totalDhikr', { count: stats.totalCounts.toLocaleString() })}
            </Typography>
          </Card>
          
          <Card variant="muted" padding="sm" style={styles.statCard}>
            <Typography variant="h4" color="gold">
              {todayCount.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="muted">
              {t('tasbeeh.today')}
            </Typography>
          </Card>
          
          <Card variant="muted" padding="sm" style={styles.statCard}>
            <Typography variant="h4" color="success">
              {stats.currentStreak}
            </Typography>
            <Typography variant="caption" color="muted">
              {t('tasbeeh.streak')}
            </Typography>
          </Card>
        </View>

        {/* Selected Dhikr */}
        <TouchableOpacity
          onPress={() => setShowPresets(!showPresets)}
          activeOpacity={0.8}
        >
          <Card variant="elevated" padding="lg" style={styles.dhikrCard}>
            <Typography variant="arabicLarge" style={styles.arabicText}>
              {selectedPreset.arabic}
            </Typography>
            <Typography variant="h4" style={styles.transliteration}>
              {selectedPreset.transliteration}
            </Typography>
            <Typography variant="bodySmall" color="muted" center>
              {selectedPreset.translation}
            </Typography>
            
            <View style={styles.changeButton}>
              <Typography variant="caption" color="primary">
                {t('tasbeeh.changeDhikr')}
              </Typography>
              <Icon name="chevron-down" size="xs" color={colors.primary} />
            </View>
          </Card>
        </TouchableOpacity>

        {/* Dhikr Presets (expandable) */}
        {showPresets && (
          <View style={styles.presetsContainer}>
            {presets.map((preset) => (
              <TouchableOpacity
                key={preset.id}
                onPress={() => handlePresetSelect(preset)}
                activeOpacity={0.7}
              >
                <Card
                  variant={selectedPreset.id === preset.id ? 'highlight' : 'default'}
                  padding="md"
                  style={styles.presetCard}
                >
                  <View style={styles.presetContent}>
                    <View style={styles.presetInfo}>
                      <Typography variant="arabicSmall">
                        {preset.arabic}
                      </Typography>
                      <Typography variant="label">
                        {preset.transliteration}
                      </Typography>
                    </View>
                    <Badge variant="outline" size="sm">
                      {preset.targetCount}x
                    </Badge>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Counter */}
        <View style={styles.counterContainer}>
          <Animated.View
            style={[
              styles.counterWrapper,
              {
                transform: [
                  { scale: Animated.multiply(scaleAnim, pulseAnim) },
                ],
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleCounterPress}
              activeOpacity={0.9}
              style={[
                styles.counterButton,
                {
                  backgroundColor: colors.primary,
                  width: COUNTER_SIZE,
                  height: COUNTER_SIZE,
                  borderRadius: COUNTER_SIZE / 2,
                },
              ]}
            >
              {/* Progress Ring */}
              <CircularProgress
                progress={progress}
                size={COUNTER_SIZE - 20}
                strokeWidth={6}
                color={colors.gold}
                backgroundColor="rgba(255,255,255,0.2)"
                showLabel={false}
              >
                <View style={styles.counterContent}>
                  <Typography variant="h1" style={styles.countText}>
                    {currentCount}
                  </Typography>
                  <Typography variant="bodySmall" style={styles.targetText}>
                    / {targetCount}
                  </Typography>
                </View>
              </CircularProgress>
            </TouchableOpacity>
          </Animated.View>
          
          <Typography variant="caption" color="muted" style={styles.tapHint}>
            {t('tasbeeh.tapToCount')}
          </Typography>
        </View>

        {/* Target Selector */}
        <View style={styles.targetSelector}>
          <Typography variant="label" color="muted">
            {t('tasbeeh.target', { target: targetCount.toLocaleString() })}
          </Typography>
          <View style={styles.targetButtons}>
            {[33, 99, 100, 1000].map((count) => (
              <TouchableOpacity
                key={count}
                onPress={() => setTargetCount(count)}
                style={[
                  styles.targetButton,
                  {
                    backgroundColor: targetCount === count ? colors.primary : colors.backgroundSecondary,
                  },
                ]}
              >
                <Typography
                  variant="label"
                  style={{ color: targetCount === count ? '#FFFFFF' : colors.text }}
                >
                  {count}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            variant="outline"
            icon="refresh"
            onPress={handleReset}
            style={styles.actionButton}
            disabled={currentCount === 0}
          >
            {t('tasbeeh.reset')}
          </Button>
          
          <Button
            variant="primary"
            icon="check"
            onPress={handleComplete}
            style={styles.actionButton}
            disabled={currentCount === 0}
          >
            {t('tasbeeh.complete')}
          </Button>
        </View>

        {/* Reward Info */}
        {selectedPreset.reward && (
          <Card variant="muted" padding="md" style={styles.rewardCard}>
            <View style={styles.rewardContent}>
              <Icon name="star" size="md" color={colors.gold} />
              <Typography variant="bodySmall" color="secondary" style={styles.rewardText}>
                {selectedPreset.reward}
              </Typography>
            </View>
          </Card>
        )}

        <ContentNotice compact style={styles.noticeCard} />

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 12,
  },
  dhikrCard: {
    alignItems: 'center',
    borderRadius: 20,
    marginBottom: 16,
  },
  arabicText: {
    marginBottom: 8,
  },
  transliteration: {
    marginBottom: 4,
  },
  changeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 4,
  },
  presetsContainer: {
    gap: 8,
    marginBottom: 16,
  },
  presetCard: {
    borderRadius: 12,
  },
  presetContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  presetInfo: {
    gap: 4,
  },
  counterContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  counterWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  counterButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterContent: {
    alignItems: 'center',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '700',
  },
  targetText: {
    color: 'rgba(255,255,255,0.7)',
    marginTop: -8,
  },
  tapHint: {
    marginTop: 16,
  },
  targetSelector: {
    alignItems: 'center',
    marginTop: 8,
  },
  targetButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  targetButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  actionButton: {
    flex: 1,
  },
  rewardCard: {
    marginTop: 20,
    borderRadius: 12,
  },
  noticeCard: {
    marginTop: 16,
  },
  rewardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rewardText: {
    flex: 1,
  },
  bottomPadding: {
    height: 100,
  },
});
