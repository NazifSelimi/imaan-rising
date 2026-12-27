import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Typography } from '@/src/components/ui';
import { Chip, Chips, Panel, Screen, Section, StepperRow, ToggleRow } from '@/src/components/kit';
import { QURAN_SOURCES } from '@/src/constants';
import { useToday } from '@/src/hooks/clock';
import { PRAYER_KEYS } from '@/src/lib/core';
import { RECITERS, reciterFor } from '@/src/lib/quran';
import type { ScreenProps } from '@/src/navigation';
import { DAILY_GOALS, isQuranPaused, useQuranStore } from '@/src/stores/quran.store';
import { useUserStore } from '@/src/stores/user.store';

export function QuranSettingsScreen({ navigation }: ScreenProps<'QuranSettings'>) {
  const { t } = useTranslation();
  const today = useToday();
  const quran = useQuranStore();
  const { settings: user, update } = useUserStore();
  const { settings, updateSettings } = quran;
  const paused = isQuranPaused(quran);
  return (
    <Screen title={t('quran.readerSettings')} onBack={navigation.goBack}>
      <Section title={t('quran.dailyGoal')} help={t('quran.dailyGoalHelp')}>
        <Chips>
          {DAILY_GOALS.map((goal) => (
            <Chip key={goal} label={t('quran.ayahCount', { count: goal })} selected={quran.dailyGoal === goal} onPress={() => quran.setDailyGoal(goal)} />
          ))}
        </Chips>
      </Section>
      <Section title={t('quran.reminder')}>
        <Chips>
          <Chip label={t('quran.reminderNone')} selected={!user.quranReminderAfter} onPress={() => update({ quranReminderAfter: null })} />
          {PRAYER_KEYS.map((key) => (
            <Chip key={key} label={t(`prayer.${key}`)} selected={user.quranReminderAfter === key} onPress={() => update({ quranReminderAfter: key })} />
          ))}
        </Chips>
      </Section>
      <Section title={paused ? t('quran.paused') : t('quran.pause')} help={t('quran.pauseHelp')}>
        <Button variant="outline" onPress={() => (paused ? quran.endPause(today) : quran.startPause(today))}>
          {t(paused ? 'quran.resume' : 'quran.pause')}
        </Button>
      </Section>
      <Section title={t('quran.arabicFontSize')}>
        <Panel>
          <StepperRow label={t('quran.arabicFontSize')} value={settings.arabicFontSize} min={22} max={54} step={4} onChange={(arabicFontSize) => updateSettings({ arabicFontSize })} />
          <Typography variant="arabic" center style={{ fontSize: settings.arabicFontSize }}>{t('quran.bismillah')}</Typography>
          <ToggleRow label={t('quran.showTranslation')} value={settings.showTranslation} onChange={(showTranslation) => updateSettings({ showTranslation })} />
          <ToggleRow label={t('quran.showTransliteration')} value={settings.showTransliteration} onChange={(showTransliteration) => updateSettings({ showTransliteration })} />
        </Panel>
      </Section>
      <Section title={t('quran.reciter')}>
        <Chips>
          {RECITERS.map((reciter) => (
            <Chip key={reciter.id} label={reciter.name} selected={reciterFor(settings.selectedReciter).id === reciter.id} onPress={() => updateSettings({ selectedReciter: reciter.id })} />
          ))}
        </Chips>
      </Section>
      <Section title={t('quran.source')}>
        <Typography variant="bodySmall" color="secondary">Tanzil.net (Uthmani)</Typography>
        <Typography variant="bodySmall" color="secondary">{QURAN_SOURCES[user.language]}</Typography>
      </Section>
    </Screen>
  );
}
