/**
 * =============================================================================
 * IMAAN RISING - Gender Selection Screen (Onboarding Step 3)
 * =============================================================================
 * 
 * Allows users to select their gender for personalized content and avatars.
 * This determines:
 * - The guide character shown throughout the app
 * - Gender-specific duas and content
 * - Appropriate Islamic greetings
 * 
 * =============================================================================
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useUserStore } from '../../stores/user.store';
import { Button, Typography, Icon, Card, GenderAvatar } from '../../components/ui';
import { Gender } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface GenderScreenProps {
  onNext: () => void;
  onBack: () => void;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 72) / 2;

export function GenderScreen({ onNext, onBack }: GenderScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { preferences, setGender } = useUserStore();
  
  const [selectedGender, setSelectedGender] = useState<Gender | null>(
    preferences.gender
  );

  const handleGenderSelect = (gender: Gender) => {
    setSelectedGender(gender);
  };

  const handleContinue = () => {
    if (selectedGender) {
      setGender(selectedGender);
      onNext();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.progressDot, { backgroundColor: colors.border }]} />
        </View>
        
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Typography variant="h2" style={styles.title}>
          {t('onboarding.selectGender')}
        </Typography>
        
        <Typography variant="body" color="secondary" style={styles.subtitle}>
          {t('onboarding.genderDescription')}
        </Typography>

        {/* Gender Options */}
        <View style={styles.genderOptions}>
          {/* Male Option */}
          <GenderOption
            gender="male"
            label={t('common.male')}
            isSelected={selectedGender === 'male'}
            onSelect={() => handleGenderSelect('male')}
            colors={colors}
          />

          {/* Female Option */}
          <GenderOption
            gender="female"
            label={t('common.female')}
            isSelected={selectedGender === 'female'}
            onSelect={() => handleGenderSelect('female')}
            colors={colors}
          />
        </View>

        {/* Explanation */}
        <View style={[styles.infoBox, { backgroundColor: colors.backgroundSecondary }]}>
          <Icon name="info" size="sm" color={colors.textMuted} />
          <Typography variant="caption" color="muted" style={styles.infoText}>
            {t('onboarding.genderInfo')}
          </Typography>
        </View>
      </View>

      {/* Bottom CTA */}
      <View style={styles.bottomContainer}>
        <Button
          onPress={handleContinue}
          variant="primary"
          size="lg"
          fullWidth
          disabled={!selectedGender}
        >
          {t('common.continue')}
        </Button>
      </View>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

interface GenderOptionProps {
  gender: Gender;
  label: string;
  isSelected: boolean;
  onSelect: () => void;
  colors: any;
}

function GenderOption({ 
  gender, 
  label, 
  isSelected, 
  onSelect, 
  colors 
}: GenderOptionProps) {
  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.7}
      style={{ width: CARD_WIDTH }}
    >
      <Card
        variant={isSelected ? 'highlight' : 'outlined'}
        padding="lg"
        style={[
          styles.genderCard,
          isSelected && { 
            borderColor: colors.primary,
            borderWidth: 2,
          },
        ]}
      >
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <GenderAvatar
            gender={gender}
            size="xxl"
            variant={isSelected ? 'happy' : 'default'}
          />
        </View>

        {/* Label */}
        <Typography 
          variant="h4" 
          center
          style={{ color: isSelected ? colors.primary : colors.text }}
        >
          {label}
        </Typography>

        {/* Selection Indicator */}
        <View
          style={[
            styles.checkContainer,
            {
              backgroundColor: isSelected ? colors.primary : 'transparent',
              borderColor: isSelected ? colors.primary : colors.border,
            },
          ]}
        >
          {isSelected && (
            <Icon name="check" size="sm" color="#FFFFFF" />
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
  progressContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 32,
  },
  genderOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  genderCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  checkContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    marginTop: 32,
    gap: 12,
  },
  infoText: {
    flex: 1,
    lineHeight: 20,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
});
