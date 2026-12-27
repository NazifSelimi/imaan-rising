import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Icon, SearchInput, Typography } from '@/src/components/ui';
import { Bar, Chip, Chips, IconButton, Panel } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { useToday } from '@/src/hooks/clock';
import { surahName } from '@/src/data/surah-names';
import { JUZ_STARTS, juzProgress, readInSurah, searchSurahs, SURAHS, surahInfo, TOTAL_AYAHS, totalRead, type AyahRef } from '@/src/lib/quran';
import type { ScreenProps } from '@/src/navigation';
import { quranStreak, useQuranStore } from '@/src/stores/quran.store';
import { useLanguage } from '@/src/stores/user.store';

type Tab = 'surahs' | 'juz' | 'bookmarks';
interface Row {
  key: string;
  number: string;
  title: string;
  detail: string;
  arabic?: string;
  progress?: number;
  ref: AyahRef;
  bookmark?: boolean;
}

export function QuranScreen({ navigation }: ScreenProps<'Quran'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const language = useLanguage();
  const today = useToday();
  const quran = useQuranStore();
  const { read, bookmarks, lastRead } = quran;
  const [tab, setTab] = useState<Tab>('surahs');
  const [query, setQuery] = useState('');

  const rows = useMemo((): Row[] => {
    if (tab === 'juz') {
      return JUZ_STARTS.map((ref, index) => ({
        key: `juz-${index}`, number: `${index + 1}`, title: `${t('quran.juz')} ${index + 1}`,
        detail: `${surahName(surahInfo(ref.surah), language)} ${ref.surah}:${ref.ayah}`, progress: juzProgress(read, index + 1), ref,
      }));
    }
    if (tab === 'bookmarks') {
      return bookmarks.map(({ id, surahNumber: surah, ayahNumber: ayah }) => ({
        key: id, number: `${surah}`, title: surahName(surahInfo(surah), language), detail: `${t('quran.ayah')} ${ayah}`,
        arabic: surahInfo(surah).arabicName, ref: { surah, ayah }, bookmark: true,
      }));
    }
    return searchSurahs(query, language).map((surah) => ({
      key: `surah-${surah.number}`, number: `${surah.number}`, title: surahName(surah, language), arabic: surah.arabicName,
      detail: [language === 'en' ? surah.meaning : '', t(surah.revelationType === 'Meccan' ? 'quran.meccan' : 'quran.medinan'), t('quran.ayahCount', { count: surah.ayahs })].filter(Boolean).join(' · '),
      progress: readInSurah(read, surah.number) / surah.ayahs, ref: { surah: surah.number, ayah: 1 },
    }));
  }, [tab, query, read, bookmarks, language, t]);

  const total = totalRead(read);
  const finished = SURAHS.filter((surah) => readInSurah(read, surah.number) === surah.ayahs).length;
  const streak = quranStreak(quran, today).current;

  const header = (
    <View style={styles.header}>
      <Panel>
        <View style={styles.row}>
          <Typography variant="h3" style={styles.flex}>{t('quran.title')}</Typography>
          <IconButton icon="sliders" label={t('quran.readerSettings')} onPress={() => navigation.navigate('QuranSettings')} />
        </View>
        <Bar value={total / TOTAL_AYAHS} color={colors.gold} />
        <Typography variant="bodySmall" color="secondary">
          {t('quran.totalRead', { count: total, total: TOTAL_AYAHS })} · {t('quran.surahsDone', { count: finished })}
        </Typography>
        <Button onPress={() => navigation.navigate('QuranReader', lastRead ?? { surah: 1, ayah: 1 })}>
          {lastRead ? t('today.continueAt', { surah: surahName(surahInfo(lastRead.surah), language), ayah: lastRead.ayah }) : t('today.start')}
        </Button>
        {streak > 0 ? <Typography variant="label" color="gold" center>{t('today.streak', { count: streak })}</Typography> : null}
      </Panel>
      <Chips>
        <Chip label={t('quran.surahs')} selected={tab === 'surahs'} onPress={() => setTab('surahs')} />
        <Chip label={t('quran.juz')} selected={tab === 'juz'} onPress={() => setTab('juz')} />
        <Chip label={t('quran.bookmarks')} selected={tab === 'bookmarks'} onPress={() => setTab('bookmarks')} />
      </Chips>
      {tab === 'surahs' ? <SearchInput placeholder={t('quran.searchSurah')} value={query} onChangeText={setQuery} onClear={() => setQuery('')} /> : null}
    </View>
  );

  return (
    <FlatList
      data={rows}
      keyExtractor={(row) => row.key}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Typography color="muted" center>{tab === 'bookmarks' ? t('quran.bookmark.noBookmarksDesc') : t('common.noResults')}</Typography>
      }
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.list}
      initialNumToRender={14}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('QuranReader', item.ref)}
          style={[styles.item, { borderBottomColor: colors.divider }]}
        >
          <View style={[styles.number, { borderColor: item.progress === 1 ? colors.gold : colors.border }, item.progress === 1 && { backgroundColor: colors.gold }]}>
            <Typography variant="label" style={item.progress === 1 ? styles.onGold : undefined}>{item.number}</Typography>
          </View>
          <View style={styles.flex}>
            <Typography variant="label">{item.title}</Typography>
            <Typography variant="caption" color="muted">{item.detail}</Typography>
            {item.progress && item.progress < 1 ? <View style={styles.progress}><Bar value={item.progress} /></View> : null}
          </View>
          {item.arabic ? <Typography variant="arabicSmall" color="accent">{item.arabic}</Typography> : null}
          {item.bookmark ? (
            <IconButton icon="x" label={t('quran.bookmark.remove')} onPress={() => quran.toggleBookmark(item.ref.surah, item.ref.ayah)} />
          ) : (
            <Icon name="chevron-right" size={18} color={colors.textMuted} />
          )}
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { gap: 16, paddingBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40, width: '100%', maxWidth: 680, alignSelf: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 8, borderBottomWidth: 1 },
  number: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  onGold: { color: '#2A2412' },
  progress: { paddingTop: 6 },
});
