import React, { useMemo, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { Button, ContentNotice, SearchInput, Typography } from '@/src/components/ui';
import { Chip, Chips, Panel, Screen, StateView } from '@/src/components/kit';
import { getLocalizedDuaCategories, getLocalizedDuas, type DuaCategory } from '@/src/data/duas';
import type { ScreenProps } from '@/src/navigation';
import { useLanguage } from '@/src/stores/user.store';
import type { Dua } from '@/src/types';

export function DuasScreen({ navigation }: ScreenProps<'Duas'>) {
  const { t } = useTranslation();
  const language = useLanguage();
  const duas = useMemo(() => getLocalizedDuas(language), [language]);
  const categories = useMemo(() => getLocalizedDuaCategories(language), [language]);
  const [category, setCategory] = useState<DuaCategory | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const wanted = query.trim().toLowerCase();
  const shown = duas.filter(
    (dua) =>
      (!category || dua.category === category) &&
      (!wanted || [dua.transliteration, dua.translation, dua.occasion].some((text) => text.toLowerCase().includes(wanted)))
  );
  const share = (dua: Dua) => {
    const text = `${dua.arabic}\n\n${dua.transliteration}\n\n${dua.translation}\n\n${dua.source}`;
    if (Platform.OS === 'web' && !navigator.share) void Clipboard.setStringAsync(text);
    else void Share.share({ message: text }).catch(() => {});
  };

  return (
    <Screen title={t('duas.title')} subtitle={t('duas.subtitle')} onBack={navigation.goBack}>
      <SearchInput placeholder={t('duas.search')} value={query} onChangeText={setQuery} onClear={() => setQuery('')} />
      <Chips>
        <Chip label={t('common.all')} selected={!category} onPress={() => setCategory(null)} />
        {categories.map((item) => <Chip key={item.id} label={item.name} selected={category === item.id} onPress={() => setCategory(item.id)} />)}
      </Chips>
      {shown.map((dua) => (
        <Panel key={dua.id}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === dua.id }} onPress={() => setOpen(open === dua.id ? null : dua.id)} style={styles.dua}>
            <Typography variant="label" color="accent">{dua.occasion}</Typography>
            <Typography variant="arabicMedium">{dua.arabic}</Typography>
            {open === dua.id ? <Typography color="muted" style={styles.italic}>{dua.transliteration}</Typography> : null}
            <Typography>{dua.translation}</Typography>
            <Typography variant="caption" color="muted">{t('duas.source')}: {dua.source}</Typography>
          </Pressable>
          {open === dua.id ? <View style={styles.start}><Button variant="outline" size="sm" icon="share" onPress={() => share(dua)}>{t('common.share')}</Button></View> : null}
        </Panel>
      ))}
      {shown.length === 0 ? <StateView message={t('duas.noResults')} /> : null}
      <ContentNotice compact />
    </Screen>
  );
}
const styles = StyleSheet.create({ dua: { gap: 10 }, italic: { fontStyle: 'italic' }, start: { alignItems: 'flex-start' } });
