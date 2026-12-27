import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/src/contexts/theme.context';
import type { ScreenProps } from '@/src/navigation';
import { sameHadith, useHadithStore } from '@/src/stores/hadith.store';
import type { Hadith } from '@/src/types';
import { IconButton } from './kit';
import { Typography } from './ui';

export const useHadithReference = () => {
  const { t } = useTranslation();
  return (hadith: Hadith) =>
    hadith.collection === 'encyclopedia' ? t('hadith.encyclopediaSource') : `${t(`hadith.${hadith.collection}`)} ${hadith.hadithNumber}`;
};

export function FavoriteButton({ hadith }: { hadith: Hadith }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const favorite = useHadithStore((state) => state.favorites.some((item) => sameHadith(item, hadith)));
  const toggle = useHadithStore((state) => state.toggleFavorite);
  return (
    <IconButton
      icon={favorite ? 'heart-filled' : 'heart'}
      label={t(favorite ? 'hadith.removeFromFavorites' : 'hadith.addToFavorites')}
      selected={favorite}
      color={favorite ? colors.gold : undefined}
      onPress={() => toggle(hadith)}
    />
  );
}

export function HadithCard({ hadith, navigation }: { hadith: Hadith; navigation: ScreenProps['navigation'] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const reference = useHadithReference()(hadith);
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('HadithDetail', { hadith })} style={styles.body}>
        {hadith.title ? <Typography variant="label">{hadith.title}</Typography> : null}
        <Typography numberOfLines={5}>{hadith.text}</Typography>
      </Pressable>
      <View style={styles.footer}>
        <Typography variant="caption" color="muted" style={styles.flex}>{reference} · {t('hadith.sahih')}</Typography>
        <FavoriteButton hadith={hadith} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderWidth: 1, borderRadius: 18, paddingLeft: 16, paddingRight: 8, paddingTop: 14, paddingBottom: 4 },
  body: { gap: 6, paddingRight: 8 },
  footer: { flexDirection: 'row', alignItems: 'center' },
});
