import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Icon, Typography } from '@/src/components/ui';
import { placeName } from '@/src/components/CityPicker';
import { PrayerLights } from '@/src/components/PrayerLights';
import { Chip, Chips, LinkRow, Panel, Screen, Section } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { methodFor } from '@/src/data/methods';
import { usePrayerClock } from '@/src/hooks/clock';
import { PRAYER_KEYS, TIME_KEYS } from '@/src/lib/core';
import { duration } from '@/src/lib/format';
import type { ScreenProps } from '@/src/navigation';
import { isPrayerPaused, prayerStreak, usePrayerStore } from '@/src/stores/prayer.store';
import { useUserStore } from '@/src/stores/user.store';

export function PrayerScreen({ navigation }: ScreenProps<'Prayer'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { language, gender, prayerCalculationMethod } = useUserStore((state) => state.settings);
  const clock = usePrayerClock();
  const prayers = usePrayerStore();

  if (!clock) {
    return (
      <Screen>
        <Typography variant="h3">{t('today.chooseCity')}</Typography>
        <Typography color="secondary">{t('today.chooseCityHelp')}</Typography>
        <Button onPress={() => navigation.navigate('Settings')}>{t('today.chooseCity')}</Button>
      </Screen>
    );
  }
  const paused = isPrayerPaused(prayers);
  const streak = prayerStreak(prayers, clock.prayerDay);

  return (
    <Screen>
      <View>
        <Typography variant="h2">{placeName(clock.location, language)}</Typography>
        <Typography variant="bodySmall" color="muted">{methodFor(prayerCalculationMethod).name[language]}</Typography>
      </View>

      <Panel>
        {TIME_KEYS.map((key) => {
          const isNext = clock.next === key;
          return (
            <View key={key} style={[styles.time, isNext && { backgroundColor: colors.prayerHighlight }]}>
              <Typography style={styles.flex} bold={isNext} color={key === 'sunrise' ? 'muted' : 'primary'}>{t(`prayer.${key}`)}</Typography>
              {isNext ? <Typography variant="bodySmall" color="accent">{t('today.in', { time: duration(t, clock.secondsUntilNext) })}</Typography> : null}
              <Typography variant="h4" color={key === 'sunrise' ? 'muted' : 'primary'}>{clock.times[key]}</Typography>
            </View>
          );
        })}
      </Panel>

      <LinkRow icon="compass" title={t('prayer.qibla.title')} onPress={() => navigation.navigate('Qibla')} />
      <LinkRow icon="calendar" title={t('prayer.viewMonthly')} onPress={() => navigation.navigate('PrayerCalendar')} />

      <Section title={t('prayer.habit')}>
        {paused ? (
          <Panel>
            <Typography>{t('prayer.paused')}</Typography>
            <Button variant="outline" onPress={() => prayers.endPause(clock.prayerDay)}>{t('prayer.resume')}</Button>
          </Panel>
        ) : (
          <Panel>
            <PrayerLights dateKey={clock.prayerDay} prayerDay={clock.prayerDay} begun={clock.begun} />
            <View style={styles.streak}>
              <Typography variant="label">{t('today.streak', { count: streak.current })}</Typography>
              <Typography variant="label" color="muted">{t('prayer.longest', { count: streak.longest })}</Typography>
            </View>
          </Panel>
        )}
      </Section>

      <Section title={t('prayer.focusTitle')} help={t('prayer.focusHelp')}>
        <Chips>
          {PRAYER_KEYS.map((key) => (
            <Chip
              key={key}
              label={t(`prayer.${key}`)}
              selected={prayers.focus.includes(key)}
              onPress={() =>
                prayers.setFocus(
                  prayers.focus.includes(key) ? prayers.focus.filter((item) => item !== key) : [...prayers.focus, key],
                  clock.prayerDay
                )
              }
            />
          ))}
        </Chips>
      </Section>

      {gender === 'female' && !paused ? (
        <Section title={t('prayer.pause')} help={t('prayer.pauseHelp')}>
          <Button variant="outline" onPress={() => prayers.startPause(clock.prayerDay)}>{t('prayer.pause')}</Button>
        </Section>
      ) : null}
      <View style={styles.note}>
        <Icon name="info" size={16} color={colors.textMuted} />
        <Typography variant="caption" color="muted" style={styles.flex}>{t('settings.calculationMethodHelp')}</Typography>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  time: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingHorizontal: 10, borderRadius: 12 },
  streak: { flexDirection: 'row', justifyContent: 'space-between' },
  note: { flexDirection: 'row', gap: 8 },
});
