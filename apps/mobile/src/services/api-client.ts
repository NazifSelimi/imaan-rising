/**
 * ImaanRising - API Client
 * 
 * Centralized HTTP client for all API requests.
 * Uses axios for consistent request/response handling.
 * 
 * TODO for Laravel Backend Integration:
 * 1. Update the baseURL to your Laravel API endpoint
 * 2. Add authentication token handling (Laravel Sanctum recommended)
 * 3. Implement refresh token logic if using JWT
 * 4. Add request/response interceptors for your API format
 * 
 * Example Laravel Sanctum integration:
 * ```typescript
 * api.interceptors.request.use((config) => {
 *   const token = await SecureStore.getItemAsync('auth_token');
 *   if (token) {
 *     config.headers.Authorization = `Bearer ${token}`;
 *   }
 *   return config;
 * });
 * ```
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_URLS } from '@/src/constants';

const formatRequestUrl = (
  config?: Pick<InternalAxiosRequestConfig, 'baseURL' | 'url'>
): string => {
  const baseURL = config?.baseURL ?? '';
  const url = config?.url ?? '';

  try {
    return new URL(url, baseURL).toString();
  } catch {
    return `${baseURL}${url}`;
  }
};

const isLocalNetworkUrl = (url?: string): boolean => {
  if (!url) {
    return false;
  }

  try {
    const hostname = new URL(url).hostname;

    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '10.0.2.2' ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
    );
  } catch {
    return false;
  }
};

/**
 * Create axios instance with default configuration
 */
const createApiClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
    timeout: 30000, // 30 second timeout
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  // Request interceptor for logging and auth
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Log request in development
      if (__DEV__) {
        console.log(`[API] ${config.method?.toUpperCase()} ${formatRequestUrl(config)}`);
      }
      
      /**
       * TODO: Add authentication header here
       * 
       * For Laravel Sanctum:
       * const token = await getAuthToken();
       * if (token) {
       *   config.headers.Authorization = `Bearer ${token}`;
       * }
       * 
       * For CSRF (if using cookie-based auth):
       * config.withCredentials = true;
       */
      
      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor for error handling
  client.interceptors.response.use(
    (response) => {
      return response;
    },
    (error: AxiosError) => {
      // Log error in development
      if (__DEV__) {
        console.error(`[API Error] ${formatRequestUrl(error.config)}: ${error.message}`);
      }

      /**
       * TODO: Handle specific error codes
       * 
       * 401 - Unauthorized: Redirect to login or refresh token
       * 403 - Forbidden: Show permission error
       * 404 - Not Found: Show not found message
       * 422 - Validation Error: Parse and show field errors
       * 429 - Too Many Requests: Show rate limit message
       * 500 - Server Error: Show generic error
       */
      
      if (error.response?.status === 401) {
        // Handle unauthorized - clear auth state and redirect to login
        // await clearAuthState();
        // router.replace('/auth/login');
      }
      
      return Promise.reject(error);
    }
  );

  return client;
};

/**
 * API clients for different services
 * 
 * Currently using external APIs directly.
 * When your Laravel backend is ready, you can:
 * 1. Route all requests through backendApi
 * 2. Keep external APIs for fallback
 * 3. Use Laravel to cache and proxy external APIs
 */

// Main backend API (your Laravel server)
export const backendApi = createApiClient(API_URLS.BACKEND);

// Quran API (AlQuran.cloud)
export const quranApi = createApiClient(API_URLS.QURAN);

// Prayer Times API (Aladhan)
export const prayerApi = createApiClient(API_URLS.PRAYER_TIMES);

// Hadith API (GitHub CDN)
export const hadithApi = createApiClient(API_URLS.HADITH);

/**
 * Helper function to handle API errors consistently
 */
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    // Handle axios-specific errors
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.statusText;
      return `Error: ${message}`;
    } else if (error.request) {
      // Request made but no response
      if (isLocalNetworkUrl(error.config?.baseURL)) {
        return "Network error. If you're testing on your phone, make sure the app uses your computer's LAN IP and the Laravel API is running with host 0.0.0.0.";
      }

      return 'Network error. Please check your connection.';
    }
  }
  // Generic error
  return 'An unexpected error occurred.';
};

/**
 * Helper to extract data from API response
 * Handles different response formats
 */
export const extractData = <T>(response: { data: T | { data: T } }): T => {
  // Handle nested data structure (common in Laravel API Resources)
  if (typeof response.data === 'object' && response.data !== null && 'data' in response.data) {
    return (response.data as { data: T }).data;
  }
  return response.data as T;
};
