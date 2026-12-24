/**
 * =============================================================================
 * IMAAN RISING - Welcome Screen (Onboarding Step 1)
 * =============================================================================
 * 
 * First screen users see - introduces the app with Islamic greeting.
 * 
 * =============================================================================
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { Button, Typography } from '../../components/ui';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface WelcomeScreenProps {
  onNext: () => void;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

const { width } = Dimensions.get('window');

export function WelcomeScreen({ onNext }: WelcomeScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Staggered entrance animation
    Animated.stagger(200, [
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Logo/Visual Element */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Crescent moon with star - Islamic symbol */}
          <View style={[styles.crescentOuter, { borderColor: colors.primary }]}>
            <View style={[styles.crescentInner, { backgroundColor: colors.background }]} />
            <View style={[styles.star, { backgroundColor: colors.gold }]} />
          </View>
        </Animated.View>

        {/* Bismillah */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Typography
            variant="arabic"
            style={[styles.bismillah, { color: colors.primary }]}
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </Typography>
          
          <Typography variant="caption" color="muted" style={styles.bismillahTranslation}>
            {t('onboarding.bismillah')}
          </Typography>
        </Animated.View>

        {/* App Title & Tagline */}
        <Animated.View
          style={[
            styles.titleContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Typography variant="h1" style={styles.appTitle}>
            ImaanRising
          </Typography>
          
          <Typography variant="body" color="secondary" center style={styles.tagline}>
            {t('onboarding.tagline')}
          </Typography>
        </Animated.View>

        {/* Features Preview */}
        <Animated.View
          style={[
            styles.featuresContainer,
            { opacity: fadeAnim },
          ]}
        >
          <FeatureItem 
            icon="📖" 
            text={t('onboarding.feature1')} 
            colors={colors}
          />
          <FeatureItem 
            icon="🕌" 
            text={t('onboarding.feature2')} 
            colors={colors}
          />
          <FeatureItem 
            icon="📿" 
            text={t('onboarding.feature3')} 
            colors={colors}
          />
        </Animated.View>
      </View>

      {/* Bottom CTA */}
      <Animated.View
        style={[
          styles.bottomContainer,
          { opacity: fadeAnim },
        ]}
      >
        <Button
          onPress={onNext}
          variant="primary"
          size="lg"
          fullWidth
        >
          {t('onboarding.getStarted')}
        </Button>
        
        <Typography variant="caption" color="muted" center style={styles.disclaimer}>
          {t('onboarding.disclaimer')}
        </Typography>
      </Animated.View>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

interface FeatureItemProps {
  icon: string;
  text: string;
  colors: any;
}

function FeatureItem({ icon, text, colors }: FeatureItemProps) {
  return (
    <View style={styles.featureItem}>
      <View style={[styles.featureIcon, { backgroundColor: colors.backgroundSecondary }]}>
        <Typography variant="h4">{icon}</Typography>
      </View>
      <Typography variant="bodySmall" color="secondary">
        {text}
      </Typography>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 32,
  },
  crescentOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 12,
  },
  crescentInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  star: {
    position: 'absolute',
    right: 18,
    top: 20,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  bismillah: {
    fontSize: 24,
    lineHeight: 48,
    textAlign: 'center',
  },
  bismillahTranslation: {
    marginTop: 8,
    fontStyle: 'italic',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appTitle: {
    marginBottom: 8,
  },
  tagline: {
    maxWidth: width * 0.7,
  },
  featuresContainer: {
    width: '100%',
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  disclaimer: {
    marginTop: 16,
    paddingHorizontal: 24,
  },
});
