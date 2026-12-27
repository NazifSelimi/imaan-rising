import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Typography } from '@/src/components/ui';
import { Panel, Screen, Section } from '@/src/components/kit';
import { eventText, getBlessedDays, HIJRI_MONTHS_ARABIC, upcomingEvents } from '@/src/data/islamic-events';
import { useToday } from '@/src/hooks/clock';
import { dateText } from '@/src/lib/dates';
import { hijriOf } from '@/src/lib/hijri';
import type { ScreenProps } from '@/src/navigation';
import { useUserStore } from '@/src/stores/user.store';

export function IslamicCalendarScreen({ navigation }: ScreenProps<'IslamicCalendar'>) {
  const { t } = useTranslation();
  const today = useToday();
  const { language, hijriAdjust } = useUserStore((state) => state.settings);
  const hijri = hijriOf(today, hijriAdjust);
  const when = (days: number) => (days === 0 ? t('common.today') : days === 1 ? t('common.tomorrow') : t('calendar.inDays', { days }));
  return (
    <Screen title={t('calendar.title')} onBack={navigation.goBack}>
      {hijri ? (
        <Panel>
          <Typography variant="h1" center>{hijri.day}. {t(`calendar.months.${hijri.month}`)} {hijri.year}</Typography>
          <Typography variant="arabicSmall" color="gold" center>{HIJRI_MONTHS_ARABIC[hijri.month - 1]}</Typography>
          <Typography color="secondary" center>{dateText(today, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Typography>
        </Panel>
      ) : null}
      <Section title={t('calendar.importantDates')} help={t('calendar.hijriAdjustHelp')}>
        {upcomingEvents(today, hijriAdjust).map((event) => {
          const text = eventText(event.id, language);
          return (
            <Panel key={event.id}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Typography variant="h4">{text.name}</Typography>
                  <Typography variant="bodySmall" color="secondary">{text.description}</Typography>
                </View>
                <View>
                  <Typography variant="label" color="accent" style={styles.right}>{when(event.days)}</Typography>
                  <Typography variant="caption" color="muted" style={styles.right}>{dateText(event.dateKey, language, { day: 'numeric', month: 'short', year: 'numeric' })}</Typography>
                </View>
              </View>
            </Panel>
          );
        })}
      </Section>
      <Section title={t('calendar.blessedDays')}>
        {getBlessedDays(language).map(({ day, description }) => (
          <View key={day}>
            <Typography variant="label">{day}</Typography>
            <Typography variant="bodySmall" color="secondary">{description}</Typography>
          </View>
        ))}
      </Section>
      <Section title={t('calendar.hijriMonths')}>
        {HIJRI_MONTHS_ARABIC.map((arabic, index) => (
          <View key={arabic} style={styles.row}>
            <Typography style={styles.flex} bold={hijri?.month === index + 1}>{index + 1}. {t(`calendar.months.${index + 1}`)}</Typography>
            <Typography variant="arabicSmall" color="secondary">{arabic}</Typography>
          </View>
        ))}
      </Section>
    </Screen>
  );
}
const styles = StyleSheet.create({ flex: { flex: 1 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, right: { textAlign: 'right' } });
