import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, ContentNotice, Typography } from '@/src/components/ui';
import { CityPicker, placeName } from '@/src/components/CityPicker';
import { Chip, Chips, LinkRow, Panel, Screen, Section, StepperRow, ToggleRow } from '@/src/components/kit';
import { LANGUAGES, QURAN_SOURCES } from '@/src/constants';
import { METHOD_ORDER, methodFor } from '@/src/data/methods';
import { useToday } from '@/src/hooks/clock';
import { TIME_KEYS } from '@/src/lib/core';
import { hijriOf } from '@/src/lib/hijri';
import type { ScreenProps } from '@/src/navigation';
import { askForExactReminders, remindersAreExact, sendTestReminder } from '@/src/services/notification.service';
import { useHadithStore } from '@/src/stores/hadith.store';
import { usePrayerStore } from '@/src/stores/prayer.store';
import { useQuranStore } from '@/src/stores/quran.store';
import { useTasbeehStore } from '@/src/stores/tasbeeh.store';
import { useUserStore } from '@/src/stores/user.store';

const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

export function SettingsScreen({ navigation }: ScreenProps<'Settings'>) {
  const { t } = useTranslation();
  const today = useToday();
  const { settings, update, setLocation } = useUserStore();
  const { language } = settings;
  const [changingCity, setChangingCity] = useState(!settings.location);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const hijri = hijriOf(today, settings.hijriAdjust);

  const [exact, setExact] = useState(true);
  useEffect(() => {
    const check = () => void remindersAreExact().then(setExact, () => setExact(true));
    check();
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && check());
    return () => subscription.remove();
  }, []);

  const test = async () => {
    const result = await sendTestReminder().catch(() => 'denied' as const);
    setTestResult(t({ sent: 'settings.testSent', denied: 'prayer.notifications.denied', web: 'prayer.notifications.webOnly' }[result]));
  };
  const eraseAll = () => {
    for (const store of [usePrayerStore, useQuranStore, useTasbeehStore, useHadithStore, useUserStore]) store.getState().reset();
  };

  return (
    <Screen title={t('settings.title')} onBack={navigation.goBack}>
      <Section title={t('settings.language')}>
        <Chips>
          {LANGUAGES.map(({ code, name }) => (
            <Chip key={code} label={name} selected={language === code} onPress={() => update({ language: code })} />
          ))}
        </Chips>
      </Section>

      <Section title={t('settings.appearance')}>
        <Chips>
          <Chip label={t('settings.themeSystem')} selected={settings.theme === 'system'} onPress={() => update({ theme: 'system' })} />
          <Chip label={t('settings.themeLight')} selected={settings.theme === 'light'} onPress={() => update({ theme: 'light' })} />
          <Chip label={t('settings.themeDark')} selected={settings.theme === 'dark'} onPress={() => update({ theme: 'dark' })} />
        </Chips>
      </Section>

      <Section title={t('settings.location')} help={changingCity ? t('settings.locationHelp') : undefined}>
        {changingCity || !settings.location ? (
          <CityPicker value={settings.location} onChange={(place) => { setLocation(place); setChangingCity(false); }} />
        ) : (
          <LinkRow icon="map-pin" title={placeName(settings.location, language)} onPress={() => setChangingCity(true)} />
        )}
      </Section>

      <Section title={t('settings.calculationMethod')} help={t('settings.calculationMethodHelp')}>
        <Chips>
          {METHOD_ORDER.map((id) => (
            <Chip key={id} label={methodFor(id).name[language]} selected={settings.prayerCalculationMethod === id} onPress={() => update({ prayerCalculationMethod: id })} />
          ))}
        </Chips>
        <Typography variant="caption" color="muted">{methodFor(settings.prayerCalculationMethod).description[language]}</Typography>
      </Section>

      <Section title={t('prayer.localAdjust')} help={t('prayer.localAdjustHelp')}>
        <Panel>
          {TIME_KEYS.map((key) => (
            <StepperRow
              key={key}
              label={t(`prayer.${key}`)}
              value={settings.prayerOffsets[key] ?? 0}
              min={-30}
              max={30}
              format={signed}
              onChange={(value) => update({ prayerOffsets: { ...settings.prayerOffsets, [key]: value } })}
            />
          ))}
        </Panel>
      </Section>

      <Section title={t('settings.notifications')}>
        <Panel>
          <ToggleRow label={t('settings.prayerNotifications')} value={settings.prayerNotificationsEnabled} onChange={(prayerNotificationsEnabled) => update({ prayerNotificationsEnabled })} />
          <ToggleRow label={t('settings.reminderSound')} value={settings.reminderSound} onChange={(reminderSound) => update({ reminderSound })} />
          {settings.prayerNotificationsEnabled ? (
            <Chips>
              {[0, 5, 10, 15, 30].map((minutes) => (
                <Chip
                  key={minutes}
                  label={minutes ? `−${t('time.minutes', { m: minutes })}` : t('common.now')}
                  selected={settings.notificationMinutesBefore === minutes}
                  onPress={() => update({ notificationMinutesBefore: minutes })}
                />
              ))}
            </Chips>
          ) : null}
          <Button variant="outline" onPress={test}>{t('settings.testNotification')}</Button>
          {testResult ? <Typography variant="bodySmall" color="secondary" center>{testResult}</Typography> : null}
        </Panel>
        {settings.prayerNotificationsEnabled && !exact ? (
          <LinkRow icon="clock" title={t('prayer.notifications.exactTitle')} body={t('prayer.notifications.exactBody')}
            onPress={() => void askForExactReminders().then(setExact, () => undefined)} />
        ) : null}
      </Section>

      <LinkRow icon="book-open" title={t('quran.readerSettings')} onPress={() => navigation.navigate('QuranSettings')} />

      <Section title={t('calendar.hijriAdjust')} help={t('calendar.hijriAdjustHelp')}>
        <Panel>
          <StepperRow
            label={hijri ? `${hijri.day}. ${t(`calendar.months.${hijri.month}`)} ${hijri.year}` : ''}
            value={settings.hijriAdjust}
            min={-1}
            max={1}
            format={signed}
            onChange={(hijriAdjust) => update({ hijriAdjust })}
          />
        </Panel>
      </Section>

      <ContentNotice />
      <Typography variant="caption" color="muted">
        {t('duas.source')}: Tanzil.net · {QURAN_SOURCES[language]} · Sahih al-Bukhari · Sahih Muslim · HadeethEnc.com · Islamic.network
      </Typography>

      <Section title={t('settings.resetData')}>
        {confirmReset ? (
          <Panel>
            <Typography variant="h4">{t('settings.resetTitle')}</Typography>
            <Typography color="secondary">{t('settings.resetBody')}</Typography>
            <Button onPress={() => setConfirmReset(false)}>{t('common.cancel')}</Button>
            <Button variant="outline" onPress={eraseAll}>{t('settings.resetConfirm')}</Button>
          </Panel>
        ) : (
          <Button variant="outline" onPress={() => setConfirmReset(true)}>{t('settings.resetData')}</Button>
        )}
      </Section>
    </Screen>
  );
}
