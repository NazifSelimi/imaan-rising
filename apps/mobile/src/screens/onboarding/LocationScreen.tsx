/**
 * =============================================================================
 * IMAAN RISING - Location Screen (Onboarding Step 4)
 * =============================================================================
 * 
 * Gets user location for accurate prayer times.
 * Offers automatic detection or manual city selection.
 * 
 * =============================================================================
 */

import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useUserStore } from '../../stores/user.store';
import { useLocation } from '../../hooks';
import { 
  Button, 
  Typography, 
  Icon, 
  Card, 
  LoadingSpinner,
  SearchInput,
} from '../../components/ui';
import { findNearestPresetCity, PRESET_CITIES } from '../../constants';
import { getMethodForCountry } from '../../services/prayer.service';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface LocationScreenProps {
  onComplete: () => void;
  onBack: () => void;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function LocationScreen({ onComplete, onBack }: LocationScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { setLocation, completeOnboarding } = useUserStore();
  const { location, loading, refresh } = useLocation();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<typeof PRESET_CITIES[0] | null>(null);
  const [useAutoLocation, setUseAutoLocation] = useState(false);
  const matchedAutoCity = useMemo(() => {
    if (!useAutoLocation || !location) {
      return null;
    }

    return findNearestPresetCity(location.latitude, location.longitude, location.countryCode);
  }, [location, useAutoLocation]);

  // Filter cities based on search
  const filteredCities = PRESET_CITIES.filter((city) =>
    city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    city.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAutoDetect = async () => {
    setUseAutoLocation(true);
    setSelectedCity(null);
    await refresh();
  };

  const handleCitySelect = (city: typeof PRESET_CITIES[0]) => {
    setSelectedCity(city);
    setUseAutoLocation(false);
  };

  const handleComplete = () => {
    if (useAutoLocation && location) {
      if (matchedAutoCity && matchedAutoCity.distanceKm <= 80) {
        setLocation({
          latitude: matchedAutoCity.city.latitude,
          longitude: matchedAutoCity.city.longitude,
          city: matchedAutoCity.city.city,
          country: matchedAutoCity.city.country,
          countryCode: matchedAutoCity.city.countryCode,
          timezone: matchedAutoCity.city.timezone,
          calculationMethod: matchedAutoCity.city.calculationMethod,
        });
      } else {
        const countryCode = location.countryCode || 'MK';
        const calculationMethod = getMethodForCountry(countryCode || location.country || '');

        setLocation({
          latitude: location.latitude,
          longitude: location.longitude,
          city: location.city || '',
          country: location.country || '',
          countryCode,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Skopje',
          calculationMethod,
        });
      }
    } else if (selectedCity) {
      setLocation({
        latitude: selectedCity.latitude,
        longitude: selectedCity.longitude,
        city: selectedCity.name,
        country: selectedCity.country,
        countryCode: selectedCity.countryCode,
        timezone: selectedCity.timezone,
        calculationMethod: selectedCity.calculationMethod,
      });
    } else {
      Alert.alert(
        t('common.error'),
        t('onboarding.locationRequired'),
        [{ text: t('common.ok') }]
      );
      return;
    }

    // Complete onboarding
    completeOnboarding();
    onComplete();
  };

  const isLocationSelected = (useAutoLocation && location) || selectedCity;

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
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
        </View>
        
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Typography variant="h2" style={styles.title}>
          {t('onboarding.selectLocation')}
        </Typography>
        
        <Typography variant="body" color="secondary" style={styles.subtitle}>
          {t('onboarding.locationDescription')}
        </Typography>

        {/* Auto-detect Option */}
        <TouchableOpacity
          onPress={handleAutoDetect}
          activeOpacity={0.7}
          disabled={loading}
        >
          <Card
            variant={useAutoLocation ? 'highlight' : 'default'}
            padding="md"
            style={[
              styles.autoDetectCard,
              useAutoLocation && { borderColor: colors.primary },
            ]}
          >
            <View style={styles.autoDetectContent}>
              <View style={[styles.iconContainer, { backgroundColor: colors.backgroundSecondary }]}>
                {loading ? (
                  <LoadingSpinner size="small" />
                ) : (
                  <Icon name="map-pin" size="md" color={colors.primary} />
                )}
              </View>
              
              <View style={styles.autoDetectText}>
                <Typography variant="h4">
                  {t('onboarding.autoDetect')}
                </Typography>
                {useAutoLocation && location ? (
                  <Typography variant="bodySmall" color="success">
                    {matchedAutoCity && matchedAutoCity.distanceKm <= 80
                      ? `${matchedAutoCity.city.name}, ${matchedAutoCity.city.country}`
                      : `${location.city}, ${location.country}`}
                  </Typography>
                ) : (
                  <Typography variant="bodySmall" color="muted">
                    {t('onboarding.useGPS')}
                  </Typography>
                )}
              </View>

              {useAutoLocation && location && (
                <Icon name="check-circle" size="md" color={colors.success} />
              )}
            </View>
          </Card>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Typography variant="caption" color="muted" style={styles.dividerText}>
            {t('common.or')}
          </Typography>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        {/* Search */}
        <SearchInput
          placeholder={t('onboarding.searchCity')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
          containerStyle={styles.searchInput}
        />

        {/* City List */}
        <ScrollView 
          style={styles.cityList}
          showsVerticalScrollIndicator={false}
        >
          {filteredCities.map((city) => (
            <CityOption
              key={`${city.name}-${city.country}`}
              city={city}
              isSelected={selectedCity?.name === city.name}
              onSelect={() => handleCitySelect(city)}
              colors={colors}
            />
          ))}
          
          {filteredCities.length === 0 && (
            <View style={styles.emptyState}>
              <Typography variant="body" color="muted" center>
                {t('common.noResults')}
              </Typography>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Bottom CTA */}
      <View style={styles.bottomContainer}>
        <Button
          onPress={handleComplete}
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isLocationSelected}
        >
          {t('onboarding.complete')}
        </Button>
      </View>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

interface CityOptionProps {
  city: typeof PRESET_CITIES[0];
  isSelected: boolean;
  onSelect: () => void;
  colors: any;
}

function CityOption({ city, isSelected, onSelect, colors }: CityOptionProps) {
  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <Card
        variant={isSelected ? 'highlight' : 'default'}
        padding="sm"
        style={[
          styles.cityCard,
          isSelected && { borderColor: colors.primary },
        ]}
      >
        <View style={styles.cityContent}>
          <View style={styles.cityInfo}>
            <Typography variant="label">
              {city.name}
            </Typography>
            <Typography variant="caption" color="muted">
              {city.country}
            </Typography>
          </View>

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
  autoDetectCard: {
    marginBottom: 16,
  },
  autoDetectContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  autoDetectText: {
    flex: 1,
    marginLeft: 16,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
  },
  searchInput: {
    marginBottom: 16,
  },
  cityList: {
    flex: 1,
  },
  cityCard: {
    marginBottom: 8,
  },
  cityContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cityInfo: {
    flex: 1,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  emptyState: {
    paddingVertical: 32,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
});
