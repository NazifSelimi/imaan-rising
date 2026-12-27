import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Typography } from '@/src/components/ui';
import { PrayerLights } from '@/src/components/PrayerLights';
import { IconButton, Panel, Screen } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { usePrayerClock, useToday } from '@/src/hooks/clock';
import { addDays, loggedCount, pausedDays, TIME_KEYS } from '@/src/lib/core';
import { dateText } from '@/src/lib/dates';
import { hijriOf } from '@/src/lib/hijri';
import { timesFor } from '@/src/lib/prayer-times';
import type { ScreenProps } from '@/src/navigation';
import { usePrayerStore } from '@/src/stores/prayer.store';
import { useUserStore } from '@/src/stores/user.store';

const monthStart = (dateKey: string) => `${dateKey.slice(0, 7)}-01`;
/** Monday is 0. */
const weekday = (dateKey: string) => (new Date(`${dateKey}T12:00:00Z`).getUTCDay() + 6) % 7;

export function PrayerCalendarScreen({ navigation }: ScreenProps<'PrayerCalendar'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const today = useToday();
  const clock = usePrayerClock();
  const { language, location, prayerCalculationMethod, prayerOffsets, hijriAdjust } = useUserStore((state) => state.settings);
  const { log, pauses } = usePrayerStore();
  const [selected, setSelected] = useState(clock?.prayerDay ?? today);
  const [month, setMonth] = useState(monthStart(selected));

  const days: string[] = [];
  for (let day = month; day.startsWith(month.slice(0, 7)); day = addDays(day, 1)) days.push(day);
  const paused = new Set(pausedDays(pauses, today));
  const times = location ? timesFor(location, prayerCalculationMethod, selected, prayerOffsets) : null;
  const hijri = hijriOf(selected, hijriAdjust);
  const move = (amount: number) => setMonth(monthStart(addDays(month, amount > 0 ? 32 : -1)));

  return (
    <Screen title={t('prayer.calendar.title')} onBack={navigation.goBack}>
      <Panel>
        <View style={styles.month}>
          <IconButton icon="chevron-left" label={t('common.previous')} onPress={() => move(-1)} />
          <Typography variant="h4" center style={styles.flex}>{dateText(month, language, { month: 'long', year: 'numeric' })}</Typography>
          <IconButton icon="chevron-right" label={t('common.next')} onPress={() => move(1)} />
        </View>
        <View style={styles.grid}>
          {[0, 1, 2, 3, 4, 5, 6].map((index) => (
            <Typography key={index} variant="caption" color="muted" center style={styles.cell}>
              {dateText(addDays('2024-01-01', index), language, { weekday: 'short' })}
            </Typography>
          ))}
          {Array.from({ length: weekday(month) }, (_, index) => <View key={`gap-${index}`} style={styles.cell} />)}
          {days.map((day) => {
            const count = loggedCount(log[day]);
            const full = count === 5;
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityState={{ selected: day === selected }}
                accessibilityLabel={`${dateText(day, language, { day: 'numeric', month: 'long' })}, ${count} / 5`}
                onPress={() => setSelected(day)}
                style={[styles.cell, styles.day, day === selected && { borderColor: colors.primary }]}
              >
                <View style={[styles.dayNumber, full && { backgroundColor: colors.gold }]}>
                  <Typography variant="label" bold={day === today} style={full ? styles.onGold : undefined}>{Number(day.slice(8))}</Typography>
                </View>
                <View style={styles.dots}>
                  {!full && !paused.has(day)
                    ? Array.from({ length: count }, (_, index) => <View key={index} style={[styles.dot, { backgroundColor: colors.gold }]} />)
                    : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Panel>

      <Panel>
        <Typography variant="h4">{dateText(selected, language, { weekday: 'long', day: 'numeric', month: 'long' })}</Typography>
        {hijri ? <Typography variant="bodySmall" color="muted">{hijri.day}. {t(`calendar.months.${hijri.month}`)} {hijri.year}</Typography> : null}
        {clock && selected <= clock.prayerDay ? (
          <PrayerLights dateKey={selected} prayerDay={clock.prayerDay} begun={selected === clock.prayerDay ? clock.begun : []} />
        ) : null}
        {times
          ? TIME_KEYS.map((key) => (
              <View key={key} style={styles.time}>
                <Typography style={styles.flex} color="secondary">{t(`prayer.${key}`)}</Typography>
                <Typography variant="label">{times[key]}</Typography>
              </View>
            ))
          : null}
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  month: { flexDirection: 'row', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center' },
  day: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: 'transparent', justifyContent: 'center' },
  dayNumber: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  onGold: { color: '#2A2412' },
  dots: { flexDirection: 'row', gap: 2, height: 4 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  time: { flexDirection: 'row' },
});
