/**
 * ImaanRising - Services Index
 * 
 * Central export point for all API services.
 * Import services from this file for cleaner imports.
 * 
 * Usage:
 * import { quranService, prayerService, hadithService } from '@/src/services';
 * 
 * TODO for Laravel Backend:
 * When your backend is ready, you may want to create a combined service
 * that handles authentication and user-specific data alongside these.
 */

// API Client utilities
export { 
  backendApi, 
  quranApi, 
  prayerApi, 
  hadithApi,
  handleApiError,
  extractData,
} from './api-client';

// Quran Service
export * as quranService from './quran.service';

// Prayer Times Service  
export * as prayerService from './prayer.service';

// Hadith Service
export * as hadithService from './hadith.service';

// Calendar Service (Hijri/Islamic)
export * as calendarService from './calendar.service';
