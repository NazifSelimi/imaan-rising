import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { addDays, prayerMoment, zonedNow } from '@/src/lib/core';
import { timesFor } from '@/src/lib/prayer-times';
import { useUserStore } from '@/src/stores/user.store';

/** The current time, refreshed every few seconds and at once when the app comes back. */
export const useNow = (everyMs = 5000) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, everyMs);
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && tick());
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [everyMs]);
  return now;
};

/** Today's date where the user prays. Reading days change at midnight. */
export const useToday = () => {
  const timezone = useUserStore((state) => state.settings.location?.timezone);
  return zonedNow(useNow(), timezone).dateKey;
};

/** Everything about "now" for prayers, or null until a city is set. */
export const usePrayerClock = () => {
  const { location, prayerCalculationMethod: method, prayerOffsets } = useUserStore((state) => state.settings);
  const clock = zonedNow(useNow(), location?.timezone);
  const { dateKey } = clock;
  const days = useMemo(
    () =>
      location && {
        times: timesFor(location, method, dateKey, prayerOffsets),
        tomorrow: timesFor(location, method, addDays(dateKey, 1), prayerOffsets),
      },
    [location, method, dateKey, prayerOffsets]
  );
  if (!location || !days) return null;
  return { ...prayerMoment(clock, days.times, days.tomorrow.fajr), location, times: days.times, today: dateKey };
};
