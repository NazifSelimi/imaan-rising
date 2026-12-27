import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Button, Icon, Typography } from '@/src/components/ui';
import { Bar, Header, IconButton, StateView } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { surahName } from '@/src/data/surah-names';
import { useToday } from '@/src/hooks/clock';
import { juzOf, nextRef, numberInQuran, pageOf, previousRef, reciterFor, surahInfo, validRef, type AyahRef } from '@/src/lib/quran';
import type { ScreenProps } from '@/src/navigation';
import { loadQuranTexts, type QuranTexts } from '@/src/services/quran-texts';
import { isSameAyah, stopRecitation, toggleRecitation, useRecitation } from '@/src/services/recitation';
import { todayReading, useQuranStore } from '@/src/stores/quran.store';
import { useLanguage } from '@/src/stores/user.store';

/** Tapping through faster than this is looking for a place, not reading. */
const READING_MS = 1500;

export function QuranReaderScreen({ navigation, params }: ScreenProps<'QuranReader'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const language = useLanguage();
  const today = useToday();
  const quran = useQuranStore();
  const { settings, bookmarks, openAyah, markRead } = quran;
  const [ref, setRef] = useState<AyahRef>(() => validRef(params.surah, params.ayah));
  const [texts, setTexts] = useState<QuranTexts | null>(null);
  const [failed, setFailed] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [finishedSurah, setFinishedSurah] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const openedAt = useRef(Date.now());
  const scroll = useRef<React.ElementRef<typeof ScrollView>>(null);
  const recitation = useRecitation();

  const load = useCallback(() => {
    let active = true;
    setFailed(false);
    setTexts(null);
    loadQuranTexts(language).then((loaded) => active && setTexts(loaded)).catch(() => active && setFailed(true));
    return () => { active = false; };
  }, [language]);
  useEffect(load, [load]);

  const { surah, ayah } = ref;
  useEffect(() => {
    openAyah({ surah, ayah });
    openedAt.current = Date.now();
    setShowNotes(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
    // The recitation belongs to the ayah on screen.
    return stopRecitation;
  }, [surah, ayah, openAyah]);

  const reading = todayReading(quran, today);
  const wasDone = useRef(reading.done);
  useEffect(() => {
    if (reading.done && !wasDone.current) {
      setCelebrate(true);
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    wasDone.current = reading.done;
  }, [reading.done]);

  const info = surahInfo(surah);
  const position = numberInQuran(ref);
  const next = nextRef(ref);
  const previous = previousRef(ref);
  const bookmarked = bookmarks.some((bookmark) => bookmark.surahNumber === surah && bookmark.ayahNumber === ayah);
  const mine = isSameAyah(recitation.ref, ref);
  const status = mine ? recitation.status : 'idle';

  const goNext = () => {
    if (Date.now() - openedAt.current >= READING_MS) markRead(ref, today);
    setCelebrate(false);
    setFinishedSurah(ayah === info.ayahs ? surah : null);
    if (next) setRef(next);
  };
  const goBack = () => {
    setFinishedSurah(null);
    setCelebrate(false);
    if (previous) setRef(previous);
  };

  const note = texts?.notes[position];
  const translation = texts?.translation[position - 1] ?? '';

  return (
    <View style={styles.flex}>
      <Header
        title={surahName(info, language)}
        subtitle={`${t('quran.ayah')} ${ayah} / ${info.ayahs} · ${t('quran.juz')} ${juzOf(ref)} · ${t('quran.page')} ${pageOf(ref)}`}
        onBack={navigation.goBack}
        right={
          <>
            <IconButton
              icon="bookmark"
              label={t(bookmarked ? 'quran.bookmark.remove' : 'quran.bookmark.add')}
              selected={bookmarked}
              color={bookmarked ? colors.gold : undefined}
              onPress={() => quran.toggleBookmark(surah, ayah)}
            />
            <IconButton icon="sliders" label={t('quran.readerSettings')} onPress={() => navigation.navigate('QuranSettings')} />
          </>
        }
      />
      <Bar value={reading.count / reading.goal} color={reading.done ? colors.gold : colors.primary} />

      {texts ? (
        <ScrollView ref={scroll} contentContainerStyle={styles.content}>
          {finishedSurah ? <Typography color="gold" center>{surahName(surahInfo(finishedSurah), language)}: {t('quran.surahFinished')}</Typography> : null}
          {celebrate ? <Typography color="gold" center>{t('today.goalDone')}</Typography> : null}
          {ayah === 1 ? (
            <View style={styles.opening}>
              <Typography variant="arabicLarge" color="accent" center>{info.arabicName}</Typography>
              {surah !== 1 && surah !== 9 ? <Typography variant="arabicSmall" color="secondary" center>{t('quran.bismillah')}</Typography> : null}
            </View>
          ) : null}
          <Typography
            variant="arabic"
            style={{ fontSize: settings.arabicFontSize }}
            accessibilityLanguage="ar"
          >
            {texts.arabic[position - 1]}
          </Typography>
          {settings.showTransliteration ? <Typography color="muted" style={styles.italic}>{texts.transliteration[position - 1]}</Typography> : null}
          {settings.showTranslation ? <Typography variant="bodyLarge">{withMarks(translation, colors.gold)}</Typography> : null}
          {settings.showTranslation && note ? (
            <View style={styles.notes}>
              <Button variant="ghost" size="sm" icon={showNotes ? 'chevron-up' : 'chevron-down'} onPress={() => setShowNotes(!showNotes)}>{t('quran.notes')}</Button>
              {showNotes ? <Typography variant="bodySmall" color="secondary">{note}</Typography> : null}
            </View>
          ) : null}
          {status === 'error' ? <Typography variant="bodySmall" color="error" center>{t('quran.audioFailed')}</Typography> : null}
          {status === 'playing' || status === 'loading' ? (
            <View style={styles.playing} accessibilityLiveRegion="polite">
              <Icon name="volume-2" size={18} color={colors.gold} />
              <Typography variant="bodySmall" color="gold">{t(status === 'playing' ? 'quran.playing' : 'common.loading')} · {reciterFor(settings.selectedReciter).name}</Typography>
            </View>
          ) : null}
        </ScrollView>
      ) : (
        <View style={styles.flex}>
          <StateView loading={!failed} message={failed ? t('errors.generic') : undefined} onRetry={failed ? load : undefined} />
        </View>
      )}

      <View style={[styles.controls, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
        <View style={[styles.previous, !previous && styles.off]} pointerEvents={previous ? 'auto' : 'none'}>
          <IconButton icon="chevron-left" label={t('common.previous')} onPress={goBack} />
        </View>
        <IconButton
          icon={status === 'playing' ? 'pause-circle' : status === 'loading' ? 'loader' : 'play-circle'}
          label={t(status === 'playing' ? 'quran.pauseAyah' : 'quran.playAyah')}
          color={colors.primary}
          onPress={() => toggleRecitation(ref, settings.selectedReciter)}
        />
        <Button icon="chevron-right" iconPosition="right" disabled={!texts} onPress={goNext} style={styles.flex}>{t(next ? 'common.next' : 'common.done')}</Button>
      </View>
    </View>
  );
}

/** Shows footnote markers such as [2] small and out of the way. */
const withMarks = (text: string, color: string) =>
  text.split(/(\[\d+\])/).map((part, index) =>
    /^\[\d+\]$/.test(part) ? <Typography key={index} variant="caption" style={{ color }}>{part}</Typography> : part
  );

const styles = StyleSheet.create({
  previous: { flex: 1, alignItems: 'flex-start' },
  off: { opacity: 0.25 },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingBottom: 40, gap: 20, width: '100%', maxWidth: 720, alignSelf: 'center' },
  opening: { gap: 4 },
  italic: { fontStyle: 'italic' },
  notes: { gap: 8, alignItems: 'flex-start' },
  playing: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 18 },
});
