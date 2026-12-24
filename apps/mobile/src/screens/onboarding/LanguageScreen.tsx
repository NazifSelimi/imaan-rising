/**
 * =============================================================================
 * IMAAN RISING - Language Selection Screen (Onboarding Step 2)
 * =============================================================================
 * 
 * Allows users to select their preferred language from supported options.
 * 
 * =============================================================================
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useUserStore } from '../../stores/user.store';
import { Button, Typography, Icon, Card } from '../../components/ui';
import { SUPPORTED_LANGUAGES } from '../../constants';
import { SupportedLanguage } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface LanguageScreenProps {
  onNext: () => void;
  onBack: () => void;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function LanguageScreen({ onNext, onBack }: LanguageScreenProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const { preferences, setLanguage } = useUserStore();
  
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(
    preferences.language || 'en'
  );

  const handleLanguageSelect = async (langCode: SupportedLanguage) => {
    setSelectedLanguage(langCode);
    // Change app language immediately for preview
    await i18n.changeLanguage(langCode);
  };

  const handleContinue = () => {
    setLanguage(selectedLanguage);
    onNext();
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
          <View style={[styles.progressDot, { backgroundColor: colors.border }]} />
          <View style={[styles.progressDot, { backgroundColor: colors.border }]} />
        </View>
        
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Typography variant="h2" style={styles.title}>
          {t('onboarding.selectLanguage')}
        </Typography>
        
        <Typography variant="body" color="secondary" style={styles.subtitle}>
          {t('onboarding.languageDescription')}
        </Typography>

        {/* Language List */}
        <ScrollView 
          style={styles.languageList}
          showsVerticalScrollIndicator={false}
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <LanguageOption
              key={lang.code}
              language={lang}
              isSelected={selectedLanguage === lang.code}
              onSelect={() => handleLanguageSelect(lang.code)}
              colors={colors}
            />
          ))}
        </ScrollView>
      </View>

      {/* Bottom CTA */}
      <View style={styles.bottomContainer}>
        <Button
          onPress={handleContinue}
          variant="primary"
          size="lg"
          fullWidth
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

interface LanguageOptionProps {
  language: (typeof SUPPORTED_LANGUAGES)[0];
  isSelected: boolean;
  onSelect: () => void;
  colors: any;
}

function LanguageOption({ language, isSelected, onSelect, colors }: LanguageOptionProps) {
  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <Card
        variant={isSelected ? 'highlight' : 'default'}
        padding="md"
        style={[
          styles.languageCard,
          isSelected && { borderColor: colors.primary },
        ]}
      >
        <View style={styles.languageContent}>
          {/* Flag */}
          <View style={styles.flagContainer}>
            <Typography variant="h3">{language.flag}</Typography>
          </View>

          {/* Language Info */}
          <View style={styles.languageInfo}>
            <Typography variant="h4">
              {language.name}
            </Typography>
            <Typography variant="bodySmall" color="muted">
              {language.englishName}
            </Typography>
          </View>

          {/* Selection Indicator */}
          <View
            style={[
              styles.radioOuter,
              {
                borderColor: isSelected ? colors.primary : colors.border,
              },
            ]}
          >
            {isSelected && (
              <View
                style={[
                  styles.radioInner,
                  { backgroundColor: colors.primary },
                ]}
              />
            )}
          </View>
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
    marginBottom: 24,
  },
  languageList: {
    flex: 1,
  },
  languageCard: {
    marginBottom: 12,
  },
  languageContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageInfo: {
    flex: 1,
    marginLeft: 16,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
});
