/**
 * =============================================================================
 * IMAAN RISING - Custom Hooks
 * =============================================================================
 * 
 * Reusable hooks for common functionality across the app.
 * 
 * =============================================================================
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { AppState, AppStateStatus, Dimensions } from 'react-native';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import { useUserStore } from '../stores/user.store';

// -----------------------------------------------------------------------------
// useLocation - Get user's current location
// -----------------------------------------------------------------------------

interface LocationResult {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

interface UseLocationReturn {
  location: LocationResult | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
}

/**
 * Hook to get and manage user location
 * Used for prayer times and Qibla direction
 * 
 * LARAVEL INTEGRATION:
 * - Location can be saved to user profile
 * - Endpoint: PUT /api/user/location
 * - Payload: { latitude, longitude, city, country }
 */
export function useLocation(): UseLocationReturn {
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (err) {
      console.error('[ImaanRising] Location permission error:', err);
      return false;
    }
  };

  const refresh = async () => {
    setLoading(true);
    setError(null);

    try {
      const hasPermission = await requestPermission();
      
      if (!hasPermission) {
        setError('Location permission denied');
        setLoading(false);
        return;
      }

      // Get current position
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = position.coords;

      // Reverse geocode to get city/country
      const [geocode] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      setLocation({
        latitude,
        longitude,
        city: geocode?.city || geocode?.subregion || undefined,
        country: geocode?.country || undefined,
      });
    } catch (err) {
      console.error('[ImaanRising] Location fetch error:', err);
      setError('Failed to get location');
    } finally {
      setLoading(false);
    }
  };

  return { location, loading, error, refresh, requestPermission };
}

// -----------------------------------------------------------------------------
// useAudioPlayer - Audio playback for Quran recitation
// -----------------------------------------------------------------------------

interface UseAudioPlayerReturn {
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  play: (uri: string) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  stop: () => Promise<void>;
  seek: (position: number) => Promise<void>;
  setPlaybackRate: (rate: number) => Promise<void>;
}

/**
 * Hook for audio playback (Quran recitation, duas, etc.)
 * Manages expo-av Sound instance
 */
export function useAudioPlayer(): UseAudioPlayerReturn {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const play = async (uri: string) => {
    try {
      setIsLoading(true);

      // Unload previous sound if exists
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      // Configure audio mode for background playback
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Load and play the audio
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      soundRef.current = sound;
      setIsPlaying(true);
    } catch (err) {
      console.error('[ImaanRising] Audio play error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setCurrentTime(status.positionMillis / 1000);
      setDuration(status.durationMillis / 1000);
      setIsPlaying(status.isPlaying);

      // Handle playback finished
      if (status.didJustFinish) {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    }
  };

  const pause = async () => {
    if (soundRef.current) {
      await soundRef.current.pauseAsync();
      setIsPlaying(false);
    }
  };

  const resume = async () => {
    if (soundRef.current) {
      await soundRef.current.playAsync();
      setIsPlaying(true);
    }
  };

  const stop = async () => {
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.setPositionAsync(0);
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  const seek = async (position: number) => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(position * 1000);
      setCurrentTime(position);
    }
  };

  const setPlaybackRate = async (rate: number) => {
    if (soundRef.current) {
      await soundRef.current.setRateAsync(rate, true);
    }
  };

  return {
    isPlaying,
    isLoading,
    currentTime,
    duration,
    play,
    pause,
    resume,
    stop,
    seek,
    setPlaybackRate,
  };
}

// -----------------------------------------------------------------------------
// useAppState - Track app foreground/background state
// -----------------------------------------------------------------------------

/**
 * Hook to track app state changes
 * Useful for refreshing prayer times when app comes to foreground
 */
export function useAppState(): AppStateStatus {
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState);
    return () => subscription.remove();
  }, []);

  return appState;
}

// -----------------------------------------------------------------------------
// useCountdown - Countdown timer for prayer times
// -----------------------------------------------------------------------------

interface UseCountdownReturn {
  timeRemaining: string;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

/**
 * Countdown timer hook
 * @param targetTime - Target Date object to count down to
 */
export function useCountdown(targetTime: Date | null): UseCountdownReturn {
  const [timeRemaining, setTimeRemaining] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: true,
  });

  useEffect(() => {
    if (!targetTime) return;

    const calculateTimeRemaining = () => {
      const now = new Date();
      const diff = targetTime.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining({ hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining({ hours, minutes, seconds, isExpired: false });
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [targetTime]);

  // Format time string
  const formatTime = () => {
    const { hours, minutes, seconds } = timeRemaining;
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
  };

  return {
    timeRemaining: formatTime(),
    ...timeRemaining,
  };
}

// -----------------------------------------------------------------------------
// useDebounce - Debounce value changes
// -----------------------------------------------------------------------------

/**
 * Debounce hook for search inputs, etc.
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// -----------------------------------------------------------------------------
// useDimensions - Track screen dimensions
// -----------------------------------------------------------------------------

interface ScreenDimensions {
  width: number;
  height: number;
  isSmall: boolean;
  isMedium: boolean;
  isLarge: boolean;
}

/**
 * Hook to track screen dimensions and breakpoints
 */
export function useDimensions(): ScreenDimensions {
  const [dimensions, setDimensions] = useState(() => {
    const { width, height } = Dimensions.get('window');
    return { width, height };
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions({ width: window.width, height: window.height });
    });

    return () => subscription.remove();
  }, []);

  return {
    ...dimensions,
    isSmall: dimensions.width < 375,
    isMedium: dimensions.width >= 375 && dimensions.width < 768,
    isLarge: dimensions.width >= 768,
  };
}

// -----------------------------------------------------------------------------
// useInterval - setInterval as a hook
// -----------------------------------------------------------------------------

/**
 * Hook wrapper for setInterval
 * Automatically cleans up on unmount
 */
export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;

    const tick = () => savedCallback.current();
    const id = setInterval(tick, delay);

    return () => clearInterval(id);
  }, [delay]);
}

// -----------------------------------------------------------------------------
// useOnboardingStatus - Check if user completed onboarding
// -----------------------------------------------------------------------------

/**
 * Hook to check and manage onboarding status
 */
export function useOnboardingStatus() {
  const { hasCompletedOnboarding, preferences } = useUserStore();
  
  return {
    isComplete: hasCompletedOnboarding,
    hasSelectedGender: preferences.gender !== null,
    hasSelectedLanguage: preferences.language !== null,
    hasSelectedLocation: preferences.location !== null,
  };
}
