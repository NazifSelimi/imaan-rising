import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { cityName, countryName, searchCities } from '@/src/data/cities';
import { detectPlace } from '@/src/services/location';
import { useLanguage } from '@/src/stores/user.store';
import type { UserLocation } from '@/src/types';
import { Button, SearchInput, Typography } from './ui';
import { Chip, Chips } from './kit';

export const placeName = (place: UserLocation, language: Parameters<typeof countryName>[1]) =>
  [cityName(place.city, language), countryName(place.country, language)].filter(Boolean).join(', ');

export function CityPicker({ value, onChange }: { value: UserLocation | null; onChange: (place: UserLocation) => void }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [query, setQuery] = useState('');
  const [state, setState] = useState<'idle' | 'searching' | 'failed'>('idle');
  const cities = searchCities(query, language);

  const detect = async () => {
    setState('searching');
    try {
      onChange(await detectPlace());
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  return (
    <View style={styles.box}>
      {value ? <Typography variant="h4" color="accent">{placeName(value, language)}</Typography> : null}
      <Button variant="outline" icon="map-pin" loading={state === 'searching'} onPress={detect}>{t('onboarding.autoDetect')}</Button>
      <Typography variant="caption" color={state === 'failed' ? 'error' : 'muted'}>
        {t(state === 'failed' ? 'onboarding.locationFailed' : 'onboarding.useGPS')}
      </Typography>
      <SearchInput placeholder={t('onboarding.searchCity')} value={query} onChangeText={setQuery} onClear={() => setQuery('')} />
      <Chips>
        {cities.map((city) => (
          <Chip key={`${city.city}-${city.countryCode}`} label={cityName(city.city, language)} selected={value?.city === city.city} onPress={() => onChange(city)} />
        ))}
      </Chips>
      {cities.length === 0 ? <Typography color="muted">{t('common.noResults')}</Typography> : null}
    </View>
  );
}
const styles = StyleSheet.create({ box: { gap: 12 } });
