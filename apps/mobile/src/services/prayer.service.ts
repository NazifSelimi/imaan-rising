/**
 * ImaanRising - Prayer Times API Service
 * 
 * Handles all prayer time calculations and fetching:
 * - Daily prayer times by location
 * - Monthly/yearly calendars
 * - Qibla direction calculation
 * 
 * Current Implementation: Aladhan API (https://aladhan.com/prayer-times-api)
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 
 * 1. Create Laravel API endpoints:
 * 
 *    Route::prefix('prayer')->group(function () {
 *      Route::get('/times', [PrayerController::class, 'getTimes']);
 *      Route::get('/calendar/{year}/{month}', [PrayerController::class, 'getCalendar']);
 *      Route::get('/qibla', [PrayerController::class, 'getQibla']);
 *      Route::get('/methods', [PrayerController::class, 'getMethods']);
 *    });
 * 
 * 2. Benefits of Laravel backend:
 *    - Cache prayer times (they rarely change for a location)
 *    - Pre-calculate for common cities in your target regions
 *    - Send push notifications for prayer times
 *    - Store user prayer tracking history
 *    - Custom calculation methods for specific mosques
 * 
 * 3. Example Laravel Controller:
 * 
 *    public function getTimes(Request $request)
 *    {
 *      $lat = $request->latitude;
 *      $lng = $request->longitude;
 *      $method = $request->method ?? 3;
 *      
 *      $cacheKey = "prayer_{$lat}_{$lng}_{$method}_" . now()->format('Y-m-d');
 *      
 *      return Cache::remember($cacheKey, 3600, function () use ($lat, $lng, $method) {
 *        return Http::get("https://api.aladhan.com/v1/timings", [
 *          'latitude' => $lat,
 *          'longitude' => $lng,
 *          'method' => $method,
 *        ])->json();
 *      });
 *    }
 * 
 * IMPORTANT: Regional Accuracy
 * ============================
 * For Balkan regions (Kosovo, Albania, Macedonia), we recommend:
 * - Method 3 (Muslim World League) as base
 * - Fine-tune with local mosque times if available
 * - Your Laravel backend can store mosque-specific adjustments
 */

import { prayerApi, handleApiError } from './api-client';
import type { 
  PrayerTimes, 
  HijriDate, 
  QiblaDirection,
  CalculationMethod,
  UserLocation 
} from '@/src/types';
import { KAABA_COORDINATES, COUNTRY_CALCULATION_METHODS } from '@/src/constants';

/**
 * Aladhan API response types
 */
interface AladhanTimingsResponse {
  code: number;
  status: string;
  data: {
    timings: {
      Fajr: string;
      Sunrise: string;
      Dhuhr: string;
      Asr: string;
      Sunset: string;
      Maghrib: string;
      Isha: string;
      Imsak: string;
      Midnight: string;
    };
    date: {
      readable: string;
      timestamp: string;
      gregorian: {
        date: string;
        format: string;
        day: string;
        weekday: { en: string };
        month: { number: number; en: string };
        year: string;
      };
      hijri: {
        date: string;
        format: string;
        day: string;
        weekday: { en: string; ar: string };
        month: { number: number; en: string; ar: string };
        year: string;
        holidays: string[];
      };
    };
    meta: {
      latitude: number;
      longitude: number;
      timezone: string;
      method: {
        id: number;
        name: string;
      };
    };
  };
}

interface AladhanQiblaResponse {
  code: number;
  status: string;
  data: {
    latitude: number;
    longitude: number;
    direction: number;
  };
}

/**
 * Get prayer times for a specific location and date
 * 
 * @param latitude - Location latitude
 * @param longitude - Location longitude
 * @param method - Calculation method (default: 3 - Muslim World League)
 * @param date - Date for prayer times (default: today)
 * @returns Promise<PrayerTimes> - Prayer times for the day
 * 
 * Laravel Endpoint: GET /api/prayer/times?lat={lat}&lng={lng}&method={method}&date={date}
 */
export const getPrayerTimes = async (
  latitude: number,
  longitude: number,
  method: CalculationMethod = 3,
  date?: Date
): Promise<PrayerTimes> => {
  try {
    // Format date for API
    const targetDate = date || new Date();
    const dateStr = `${targetDate.getDate()}-${targetDate.getMonth() + 1}-${targetDate.getFullYear()}`;
    
    // TODO: Switch to Laravel backend when ready
    // const response = await backendApi.get('/prayer/times', {
    //   params: { latitude, longitude, method, date: dateStr }
    // });
    
    const response = await prayerApi.get<AladhanTimingsResponse>('/timings', {
      params: {
        latitude,
        longitude,
        method,
        date: dateStr,
      },
    });
    
    const { timings, date: dateInfo } = response.data.data;
    
    return {
      fajr: timings.Fajr,
      sunrise: timings.Sunrise,
      dhuhr: timings.Dhuhr,
      asr: timings.Asr,
      maghrib: timings.Maghrib,
      isha: timings.Isha,
      imsak: timings.Imsak,
      midnight: timings.Midnight,
      date: dateInfo.gregorian.date,
      hijriDate: {
        day: parseInt(dateInfo.hijri.day),
        month: {
          number: dateInfo.hijri.month.number,
          en: dateInfo.hijri.month.en,
          ar: dateInfo.hijri.month.ar,
        },
        year: parseInt(dateInfo.hijri.year),
        designation: 'AH',
        holidays: dateInfo.hijri.holidays,
      },
    };
  } catch (error) {
    console.error('[PrayerService] Failed to fetch prayer times:', error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Get prayer times by city name
 * Useful when exact coordinates aren't available
 * 
 * @param city - City name
 * @param country - Country name or code
 * @param method - Calculation method
 * @returns Promise<PrayerTimes> - Prayer times for the day
 * 
 * Laravel Endpoint: GET /api/prayer/times/city?city={city}&country={country}&method={method}
 */
export const getPrayerTimesByCity = async (
  city: string,
  country: string,
  method?: CalculationMethod
): Promise<PrayerTimes> => {
  try {
    // Auto-select method based on country if not specified
    const calculationMethod = method || getMethodForCountry(country);
    
    const response = await prayerApi.get<AladhanTimingsResponse>('/timingsByCity', {
      params: {
        city,
        country,
        method: calculationMethod,
      },
    });
    
    const { timings, date: dateInfo } = response.data.data;
    
    return {
      fajr: timings.Fajr,
      sunrise: timings.Sunrise,
      dhuhr: timings.Dhuhr,
      asr: timings.Asr,
      maghrib: timings.Maghrib,
      isha: timings.Isha,
      imsak: timings.Imsak,
      midnight: timings.Midnight,
      date: dateInfo.gregorian.date,
      hijriDate: {
        day: parseInt(dateInfo.hijri.day),
        month: {
          number: dateInfo.hijri.month.number,
          en: dateInfo.hijri.month.en,
          ar: dateInfo.hijri.month.ar,
        },
        year: parseInt(dateInfo.hijri.year),
        designation: 'AH',
        holidays: dateInfo.hijri.holidays,
      },
    };
  } catch (error) {
    console.error('[PrayerService] Failed to fetch prayer times by city:', error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Get monthly prayer calendar
 * 
 * @param latitude - Location latitude
 * @param longitude - Location longitude
 * @param year - Year
 * @param month - Month (1-12)
 * @param method - Calculation method
 * @returns Promise<PrayerTimes[]> - Array of prayer times for each day
 * 
 * Laravel Endpoint: GET /api/prayer/calendar/{year}/{month}?lat={lat}&lng={lng}
 */
export const getMonthlyCalendar = async (
  latitude: number,
  longitude: number,
  year: number,
  month: number,
  method: CalculationMethod = 3
): Promise<PrayerTimes[]> => {
  const buildMonthFromDailyTimings = async () => {
    const totalDays = new Date(year, month, 0).getDate();

    return Promise.all(
      Array.from({ length: totalDays }, (_, index) =>
        getPrayerTimes(latitude, longitude, method, new Date(year, month - 1, index + 1))
      )
    );
  };

  try {
    const response = await prayerApi.get<{
      data: AladhanTimingsResponse['data'][];
    }>(`/calendar/${year}/${month}`, {
      params: {
        latitude,
        longitude,
        method,
      },
    });

    const monthData = response.data?.data;
    if (!Array.isArray(monthData) || monthData.length === 0) {
      console.warn('[PrayerService] Monthly calendar endpoint returned no data, falling back to daily timings.');
      return buildMonthFromDailyTimings();
    }

    return monthData.map((day) => ({
      fajr: day.timings.Fajr,
      sunrise: day.timings.Sunrise,
      dhuhr: day.timings.Dhuhr,
      asr: day.timings.Asr,
      maghrib: day.timings.Maghrib,
      isha: day.timings.Isha,
      date: day.date.gregorian.date,
      hijriDate: {
        day: parseInt(day.date.hijri.day),
        month: {
          number: day.date.hijri.month.number,
          en: day.date.hijri.month.en,
          ar: day.date.hijri.month.ar,
        },
        year: parseInt(day.date.hijri.year),
        designation: 'AH',
        holidays: day.date.hijri.holidays,
      },
    }));
  } catch (error) {
    console.error('[PrayerService] Failed to fetch monthly calendar:', error);

    try {
      console.warn('[PrayerService] Falling back to daily prayer-time generation for monthly calendar.');
      return await buildMonthFromDailyTimings();
    } catch (fallbackError) {
      console.error('[PrayerService] Failed to build monthly calendar from daily timings:', fallbackError);
      throw new Error(handleApiError(error));
    }
  }
};

/**
 * Get Qibla direction from a location
 * 
 * @param latitude - Location latitude
 * @param longitude - Location longitude
 * @returns Promise<QiblaDirection> - Qibla direction data
 * 
 * Laravel Endpoint: GET /api/prayer/qibla?lat={lat}&lng={lng}
 */
export const getQiblaDirection = async (
  latitude: number,
  longitude: number
): Promise<QiblaDirection> => {
  try {
    const response = await prayerApi.get<AladhanQiblaResponse>('/qibla', {
      params: {
        latitude,
        longitude,
      },
    });
    
    const { data } = response.data;
    
    // Calculate distance to Kaaba using Haversine formula
    const distance = calculateDistanceToKaaba(latitude, longitude);
    
    return {
      direction: data.direction,
      distance,
      latitude,
      longitude,
    };
  } catch (error) {
    console.error('[PrayerService] Failed to fetch Qibla direction:', error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Calculate Qibla direction locally (offline capability)
 * Uses the great circle bearing formula
 * 
 * @param latitude - User's latitude
 * @param longitude - User's longitude
 * @returns number - Direction in degrees from North
 */
export const calculateQiblaLocally = (
  latitude: number,
  longitude: number
): number => {
  const lat1 = toRadians(latitude);
  const lon1 = toRadians(longitude);
  const lat2 = toRadians(KAABA_COORDINATES.latitude);
  const lon2 = toRadians(KAABA_COORDINATES.longitude);
  
  const dLon = lon2 - lon1;
  
  const x = Math.sin(dLon) * Math.cos(lat2);
  const y = Math.cos(lat1) * Math.sin(lat2) - 
            Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  
  let bearing = Math.atan2(x, y);
  bearing = toDegrees(bearing);
  bearing = (bearing + 360) % 360;
  
  return bearing;
};

/**
 * Calculate distance to Kaaba using Haversine formula
 * 
 * @param latitude - User's latitude
 * @param longitude - User's longitude
 * @returns number - Distance in kilometers
 */
export const calculateDistanceToKaaba = (
  latitude: number,
  longitude: number
): number => {
  const R = 6371; // Earth's radius in km
  
  const lat1 = toRadians(latitude);
  const lon1 = toRadians(longitude);
  const lat2 = toRadians(KAABA_COORDINATES.latitude);
  const lon2 = toRadians(KAABA_COORDINATES.longitude);
  
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return Math.round(R * c);
};

/**
 * Get the recommended calculation method for a country
 * 
 * @param countryCode - ISO country code or country name
 * @returns CalculationMethod - Recommended calculation method
 */
export const getMethodForCountry = (countryCode: string): CalculationMethod => {
  // Convert to uppercase for matching
  const code = countryCode.toUpperCase();
  
  // Check for known country codes
  if (code in COUNTRY_CALCULATION_METHODS) {
    return COUNTRY_CALCULATION_METHODS[code as keyof typeof COUNTRY_CALCULATION_METHODS];
  }
  
  // Check for country names
  const countryNameMapping: Record<string, CalculationMethod> = {
    'KOSOVO': 3,
    'ALBANIA': 3,
    'MACEDONIA': 3,
    'NORTH MACEDONIA': 3,
    'TURKEY': 13,
    'TURKIYE': 13,
    'GERMANY': 3,
    'SWITZERLAND': 3,
    'AUSTRIA': 3,
    'BOSNIA': 3,
    'BOSNIA AND HERZEGOVINA': 3,
  };
  
  return countryNameMapping[code] || 3; // Default to MWL
};

/**
 * Get current prayer based on time
 * 
 * @param prayerTimes - Today's prayer times
 * @returns string - Current or upcoming prayer name
 */
export const getCurrentPrayer = (prayerTimes: PrayerTimes): {
  current: string;
  next: string;
  timeUntilNext: number;
} => {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const prayers = [
    { name: 'Fajr', time: parseTime(prayerTimes.fajr) },
    { name: 'Sunrise', time: parseTime(prayerTimes.sunrise) },
    { name: 'Dhuhr', time: parseTime(prayerTimes.dhuhr) },
    { name: 'Asr', time: parseTime(prayerTimes.asr) },
    { name: 'Maghrib', time: parseTime(prayerTimes.maghrib) },
    { name: 'Isha', time: parseTime(prayerTimes.isha) },
  ];
  
  let current = 'Isha';
  let next = 'Fajr';
  let timeUntilNext = 0;
  
  for (let i = 0; i < prayers.length; i++) {
    if (currentTime < prayers[i].time) {
      current = i === 0 ? 'Isha' : prayers[i - 1].name;
      next = prayers[i].name;
      timeUntilNext = prayers[i].time - currentTime;
      break;
    }
    if (i === prayers.length - 1) {
      current = prayers[i].name;
      next = prayers[0].name;
      // Time until Fajr tomorrow
      timeUntilNext = (24 * 60 - currentTime) + prayers[0].time;
    }
  }
  
  return { current, next, timeUntilNext };
};

/**
 * Helper: Parse time string to minutes from midnight
 */
const parseTime = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Helper: Convert degrees to radians
 */
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Helper: Convert radians to degrees
 */
const toDegrees = (radians: number): number => {
  return radians * (180 / Math.PI);
};

/**
 * Format time for display based on user preference
 * 
 * @param time - Time string in 24h format (HH:mm)
 * @param use24Hour - Whether to use 24-hour format
 * @returns string - Formatted time string
 */
export const formatPrayerTime = (time: string, use24Hour: boolean = false): string => {
  if (use24Hour) {
    return time;
  }
  
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

export const PrayerService = {
  getPrayerTimes,
  getPrayerTimesByCity,
  getPrayerTimesByCoordinates: getPrayerTimes,
  getMonthlyPrayerCalendar: getMonthlyCalendar,
  getQiblaDirection,
  getMethodForCountry,
  getCurrentPrayer,
  formatPrayerTime,
};
