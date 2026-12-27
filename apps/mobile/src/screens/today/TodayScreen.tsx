import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Typography } from '@/src/components/ui';
import { PrayerLights } from '@/src/components/PrayerLights';
import { Bar, LinkRow, Panel, Screen, Section } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { duaOfTheDay } from '@/src/data/duas';
import { usePrayerClock, useToday } from '@/src/hooks/clock';
import { addDays, loggedCount } from '@/src/lib/core';
import { dateText } from '@/src/lib/dates';
import { duration } from '@/src/lib/format';
import { hijriOf } from '@/src/lib/hijri';
import { surahName } from '@/src/data/surah-names';
import { surahInfo } from '@/src/lib/quran';
import type { ScreenProps } from '@/src/navigation';
import { isPrayerPaused, prayerStreak, usePrayerStore } from '@/src/stores/prayer.store';
import { isQuranPaused, quranStreak, todayReading, useQuranStore } from '@/src/stores/quran.store';
import { useUserStore } from '@/src/stores/user.store';

export function TodayScreen({ navigation }: ScreenProps<'Home'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { language, hijriAdjust } = useUserStore((state) => state.settings);
  const today = useToday();
  const clock = usePrayerClock();
  const prayers = usePrayerStore();
  const quran = useQuranStore();
  const dua = useMemo(() => duaOfTheDay(today, language), [today, language]);
  const [showYesterday, setShowYesterday] = useState(false);

  const hijri = hijriOf(today, hijriAdjust);
  const paused = isPrayerPaused(prayers);
  const reading = todayReading(quran, today);
  const readingStreak = quranStreak(quran, today).current;
  const last = quran.lastRead;
  const prayerDay = clock?.prayerDay;
  useEffect(() => setShowYesterday(false), [prayerDay]);

  const yesterday = prayerDay ? addDays(prayerDay, -1) : '';
  const yesterdayCount = loggedCount(prayers.log[yesterday]);
  // Only someone who already logs prayers is asked about yesterday, and it goes away once it is complete.
  const askYesterday = !paused && Object.keys(prayers.log).some((day) => day <= yesterday) && (yesterdayCount < 5 || showYesterday);

  return (
    <Screen>
      <View>
        <Typography variant="h2">{dateText(today, language, { weekday: 'long', day: 'numeric', month: 'long' })}</Typography>
        {hijri ? <Typography color="secondary">{hijri.day}. {t(`calendar.months.${hijri.month}`)} {hijri.year}</Typography> : null}
      </View>

      {clock ? (
        <Panel>
          <View style={styles.next}>
            <View style={styles.flex}>
              <Typography variant="label" color="secondary">{t(clock.next === 'sunrise' ? 'today.sunriseNext' : 'today.nextPrayer')}</Typography>
              <Typography variant="h1">{clock.next === 'sunrise' ? '' : `${t(`prayer.${clock.next}`)} `}{clock.times[clock.next]}</Typography>
              <Typography color="accent">{t('today.in', { time: duration(t, clock.secondsUntilNext) })}</Typography>
            </View>
          </View>
          {paused ? (
            <>
              <Typography color="secondary">{t('prayer.paused')}</Typography>
              <Button variant="outline" onPress={() => prayers.endPause(clock.prayerDay)}>{t('prayer.resume')}</Button>
            </>
          ) : (
            <>
              <PrayerLights dateKey={clock.prayerDay} prayerDay={clock.prayerDay} begun={clock.begun} />
              <Typography variant="bodySmall" color="muted" center>
                {loggedCount(prayers.log[clock.prayerDay]) === 5 ? t('today.allPrayed') : t('today.tapWhenPrayed')}
              </Typography>
              <Streak count={prayerStreak(prayers, clock.prayerDay).current} />
            </>
          )}
          {askYesterday ? (
            <View style={[styles.yesterday, { borderTopColor: colors.divider }]}>
              <Typography variant="bodySmall" color="secondary" onPress={() => setShowYesterday(!showYesterday)} accessibilityRole="button">
                {t('today.yesterdayOpen', { count: yesterdayCount })}
              </Typography>
              {showYesterday ? <PrayerLights dateKey={yesterday} prayerDay={clock.prayerDay} begun={[]} /> : null}
            </View>
          ) : null}
        </Panel>
      ) : (
        <Panel>
          <Typography variant="h3">{t('today.chooseCity')}</Typography>
          <Typography color="secondary">{t('today.chooseCityHelp')}</Typography>
          <Button onPress={() => navigation.navigate('Settings')}>{t('today.chooseCity')}</Button>
        </Panel>
      )}

      <Panel>
        <Typography variant="h3">{t('today.quranToday')}</Typography>
        {isQuranPaused(quran) ? <Typography color="secondary">{t('quran.paused')}</Typography> : null}
        <Bar value={reading.count / reading.goal} color={reading.done ? colors.gold : colors.primary} />
        <Typography color="secondary">
          {reading.done ? t('today.goalDone') : t('today.ayahsOfGoal', { count: reading.count, goal: reading.goal })}
        </Typography>
        <Button onPress={() => navigation.navigate('QuranReader', last ?? { surah: 1, ayah: 1 })}>
          {last ? t('today.continueAt', { surah: surahName(surahInfo(last.surah), language), ayah: last.ayah }) : t('today.start')}
        </Button>
        <Streak count={readingStreak} />
      </Panel>

      <Section title={t('today.dua')}>
        <Panel>
          <Typography variant="arabicMedium">{dua.arabic}</Typography>
          <Typography>{dua.translation}</Typography>
          <Typography variant="caption" color="muted">{dua.occasion} · {dua.source}</Typography>
        </Panel>
      </Section>

      <Section title={t('today.more')}>
        <LinkRow icon="repeat" title={t('tasbeeh.title')} onPress={() => navigation.navigate('Tasbeeh')} />
        <LinkRow icon="heart" title={t('duas.title')} onPress={() => navigation.navigate('Duas')} />
        <LinkRow icon="calendar" title={t('calendar.title')} onPress={() => navigation.navigate('IslamicCalendar')} />
        <LinkRow icon="star" title={t('asmaUlHusna.title')} onPress={() => navigation.navigate('AsmaUlHusna')} />
      </Section>
    </Screen>
  );
}

/** Shown only once there is something to be glad about; a lost streak is never pointed out. */
function Streak({ count }: { count: number }) {
  const { t } = useTranslation();
  return count > 0 ? <Typography variant="label" color="gold" center>{t('today.streak', { count })}</Typography> : null;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  next: { flexDirection: 'row', alignItems: 'center' },
  yesterday: { borderTopWidth: 1, paddingTop: 12, gap: 10 },
});
