import type { TFunction } from 'i18next';

export const duration = (t: TFunction, seconds: number) => {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return minutes >= 60 ? t('time.hoursMinutes', { h: Math.floor(minutes / 60), m: minutes % 60 }) : t('time.minutes', { m: minutes });
};
