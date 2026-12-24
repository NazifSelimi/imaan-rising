/**
 * =============================================================================
 * IMAAN RISING - Onboarding Navigator
 * =============================================================================
 * 
 * Manages the onboarding flow through multiple screens.
 * Uses a simple step-based state machine.
 * 
 * =============================================================================
 */

import React, { useState } from 'react';
import { WelcomeScreen } from './WelcomeScreen';
import { LanguageScreen } from './LanguageScreen';
import { GenderScreen } from './GenderScreen';
import { LocationScreen } from './LocationScreen';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type OnboardingStep = 'welcome' | 'language' | 'gender' | 'location';

interface OnboardingNavigatorProps {
  onComplete: () => void;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function OnboardingNavigator({ onComplete }: OnboardingNavigatorProps) {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');

  const goToStep = (step: OnboardingStep) => {
    setCurrentStep(step);
  };

  const renderScreen = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <WelcomeScreen
            onNext={() => goToStep('language')}
          />
        );
      
      case 'language':
        return (
          <LanguageScreen
            onNext={() => goToStep('gender')}
            onBack={() => goToStep('welcome')}
          />
        );
      
      case 'gender':
        return (
          <GenderScreen
            onNext={() => goToStep('location')}
            onBack={() => goToStep('language')}
          />
        );
      
      case 'location':
        return (
          <LocationScreen
            onComplete={onComplete}
            onBack={() => goToStep('gender')}
          />
        );
      
      default:
        return (
          <WelcomeScreen
            onNext={() => goToStep('language')}
          />
        );
    }
  };

  return renderScreen();
}

// -----------------------------------------------------------------------------
// Exports
// -----------------------------------------------------------------------------

export { WelcomeScreen, LanguageScreen, GenderScreen, LocationScreen };
