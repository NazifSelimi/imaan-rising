import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ContentNotice, SearchInput, Typography } from '@/src/components/ui';
import { Header, StateView } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { getLocalizedAsmaUlHusna } from '@/src/data/asma-ul-husna';
import type { ScreenProps } from '@/src/navigation';
import { useLanguage } from '@/src/stores/user.store';

export function AsmaUlHusnaScreen({ navigation }: ScreenProps<'AsmaUlHusna'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const language = useLanguage();
  const names = useMemo(() => getLocalizedAsmaUlHusna(language), [language]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const wanted = query.trim().toLowerCase();
  const shown = names.filter((name) => !wanted || `${name.number}` === wanted || [name.transliteration, name.meaning].some((text) => text.toLowerCase().includes(wanted)));
  return (
    <View style={styles.flex}>
      <Header title={t('asmaUlHusna.title')} subtitle={t('asmaUlHusna.subtitle')} onBack={navigation.goBack} />
      <FlatList
        data={shown}
        keyExtractor={(name) => `${name.number}`}
        extraData={open}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={<SearchInput placeholder={t('asmaUlHusna.search')} value={query} onChangeText={setQuery} onClear={() => setQuery('')} />}
        ListEmptyComponent={<StateView message={t('asmaUlHusna.noResults')} />}
        ListFooterComponent={<ContentNotice compact />}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open === item.number }}
            onPress={() => setOpen(open === item.number ? null : item.number)}
            style={[styles.name, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.row}>
              <Typography variant="label" color="muted" style={styles.number}>{item.number}</Typography>
              <View style={styles.flex}>
                <Typography variant="label">{item.transliteration}</Typography>
                <Typography variant="bodySmall" color="secondary">{item.meaning}</Typography>
              </View>
              <Typography variant="arabicMedium" color="accent">{item.arabic}</Typography>
            </View>
            {open === item.number && item.explanation ? <Typography>{item.explanation}</Typography> : null}
          </Pressable>
        )}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: 10, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, width: '100%', maxWidth: 680, alignSelf: 'center' },
  name: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  number: { width: 26 },
});
