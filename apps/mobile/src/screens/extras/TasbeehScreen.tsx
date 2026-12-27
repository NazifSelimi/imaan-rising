import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Button, Typography } from '@/src/components/ui';
import { Bar, Chip, Chips, IconButton, Panel, Screen, StateView } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { getTasbeehPresets } from '@/src/data/tasbeeh';
import { zonedNow } from '@/src/lib/core';
import { dateText } from '@/src/lib/dates';
import type { ScreenProps } from '@/src/navigation';
import { lastSevenDays, tasbeehStreak, useTasbeehStore } from '@/src/stores/tasbeeh.store';
import { useLanguage } from '@/src/stores/user.store';

export function TasbeehScreen({ navigation }: ScreenProps<'Tasbeeh'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const presets = getTasbeehPresets(useLanguage());
  const store = useTasbeehStore();
  const [choosing, setChoosing] = useState(false);
  const dhikr = presets.find((preset) => preset.id === store.dhikrId) ?? presets[0];
  const today = zonedNow(new Date()).dateKey;
  const streak = tasbeehStreak(store.days, today);

  const tap = () => {
    store.tap();
    if (Platform.OS === 'web') return;
    if (store.count + 1 === dhikr.targetCount) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else void Haptics.selectionAsync();
  };

  return (
    <Screen
      title={t('tasbeeh.title')}
      onBack={navigation.goBack}
      right={<IconButton icon="clock" label={t('tasbeeh.history')} onPress={() => navigation.navigate('TasbeehHistory')} />}
    >
      <View style={styles.dhikr}>
        <Typography variant="arabicLarge" center color="accent">{dhikr.arabic}</Typography>
        <Typography variant="label" center>{dhikr.transliteration}</Typography>
        <Typography color="secondary" center>{dhikr.translation}</Typography>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('tasbeeh.tapToCount')}, ${store.count} / ${dhikr.targetCount}`}
        onPress={tap}
        style={({ pressed }) => [styles.counter, { backgroundColor: colors.card, borderColor: store.count >= dhikr.targetCount ? colors.gold : colors.primary, opacity: pressed ? 0.8 : 1 }]}
      >
        <Typography style={styles.count}>{store.count}</Typography>
        <Typography color="muted">/ {dhikr.targetCount}</Typography>
      </Pressable>
      <Typography variant="bodySmall" color="muted" center>{store.count >= dhikr.targetCount ? t('tasbeeh.completed') : t('tasbeeh.tapToCount')}</Typography>
      <Bar value={store.count / dhikr.targetCount} color={colors.gold} />
      <View style={styles.actions}>
        <Button variant="ghost" disabled={!store.count} onPress={store.clear} style={styles.flex}>{t('tasbeeh.reset')}</Button>
        <Button disabled={!store.count} onPress={store.finish} style={styles.flex}>{t('tasbeeh.complete')}</Button>
      </View>
      <Button variant="outline" onPress={() => setChoosing(!choosing)}>{t('tasbeeh.changeDhikr')}</Button>
      {choosing ? (
        <Chips>
          {presets.map((preset) => (
            <Chip key={preset.id} label={`${preset.transliteration} · ${preset.targetCount}`} selected={preset.id === dhikr.id} onPress={() => { store.choose(preset.id); setChoosing(false); }} />
          ))}
        </Chips>
      ) : null}
      <Panel>
        <View style={styles.actions}>
          <Figure label={t('tasbeeh.today')} value={(store.days[today] ?? 0) + store.count} />
          <Figure label={t('tasbeeh.streak')} value={streak} />
          <Figure label={t('tasbeeh.totalDhikr')} value={store.total + store.count} />
        </View>
      </Panel>
    </Screen>
  );
}

const Figure = ({ label, value }: { label: string; value: number }) => (
  <View style={styles.flex}>
    <Typography variant="h3" center>{value}</Typography>
    <Typography variant="caption" color="muted" center>{label}</Typography>
  </View>
);

export function TasbeehHistoryScreen({ navigation }: ScreenProps<'TasbeehHistory'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const language = useLanguage();
  const { sessions, days } = useTasbeehStore();
  const presets = getTasbeehPresets(language);
  const week = lastSevenDays(days, zonedNow(new Date()).dateKey);
  const most = Math.max(1, ...week.map((day) => day.count));
  return (
    <Screen title={t('support.tasbeehHistoryTitle')} onBack={navigation.goBack}>
      <Panel style={styles.week}>
        {week.map(({ dateKey, count }) => (
          <View key={dateKey} style={styles.weekday} accessibilityLabel={`${dateText(dateKey, language, { weekday: 'long' })}: ${count}`}>
            <Typography variant="caption" center>{count || ''}</Typography>
            <View style={[styles.column, { height: 4 + (count / most) * 90, backgroundColor: count ? colors.gold : colors.border }]} />
            <Typography variant="caption" color="muted" center>{dateText(dateKey, language, { weekday: 'short' })}</Typography>
          </View>
        ))}
      </Panel>
      {sessions.length === 0 ? <StateView message={t('support.noTasbeehSessions')} /> : null}
      {sessions.map((session) => (
        <View key={session.id} style={styles.session}>
          <View style={styles.flex}>
            <Typography variant="label">{presets.find((preset) => preset.id === session.dhikrId)?.transliteration ?? session.dhikrId}</Typography>
            <Typography variant="caption" color="muted">{dateText(zonedNow(new Date(session.at)).dateKey, language, { day: 'numeric', month: 'long' })}</Typography>
          </View>
          <Typography variant="h4">{session.count}</Typography>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dhikr: { gap: 4 },
  counter: { width: 240, height: 240, borderRadius: 120, borderWidth: 4, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 68, lineHeight: 78, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 12 },
  week: { flexDirection: 'row', alignItems: 'flex-end' },
  weekday: { flex: 1, alignItems: 'center', gap: 4 },
  column: { width: 18, borderRadius: 6 },
  session: { flexDirection: 'row', alignItems: 'center' },
});
