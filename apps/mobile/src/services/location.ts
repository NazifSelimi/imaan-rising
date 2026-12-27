import * as Location from 'expo-location';
import type { UserLocation } from '@/src/types';
import { CITIES, nearestCity } from '@/src/data/cities';

/** Asks once for the position and turns it into a named place. Throws when there is none. */
export const detectPlace = async (): Promise<UserLocation> => {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) throw new Error('denied');
  const { coords } = await Promise.race([
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 15000)),
  ]);
  const { city, km } = nearestCity(coords);
  if (km <= 12) return city;

  const [place] = await Location.reverseGeocodeAsync(coords).catch(() => []);
  const countryCode = place?.isoCountryCode ?? (km < 80 ? city.countryCode : '');
  const known = CITIES.find((item) => item.countryCode === countryCode);
  return {
    latitude: coords.latitude,
    longitude: coords.longitude,
    city: place?.city ?? place?.subregion ?? place?.region ?? (km < 80 ? city.city : `${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}`),
    country: known?.country ?? place?.country ?? '',
    countryCode,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    calculationMethod: known?.calculationMethod ?? (['US', 'CA'].includes(countryCode) ? 2 : 3),
  };
};
