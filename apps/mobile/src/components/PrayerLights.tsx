/** Five lights, one per prayer. A tap marks the prayer; one whose time has not begun cannot be marked. */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/src/contexts/theme.context';
import { PRAYER_KEYS, type PrayerKey } from '@/src/lib/core';
import { usePrayerStore } from '@/src/stores/prayer.store';
import { Icon, Typography } from './ui';

export function PrayerLights({ dateKey, prayerDay, begun }: { dateKey: string; prayerDay: string; begun: PrayerKey[] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const day = usePrayerStore((state) => state.log[dateKey]);
  const toggle = usePrayerStore((state) => state.toggle);
  return (
    <View style={styles.row}>
      {PRAYER_KEYS.map((key) => {
        const status = day?.[key];
        const open = dateKey < prayerDay || begun.includes(key);
        const name = t(`prayer.${key}`);
        return (
          <Pressable
            key={key}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: Boolean(status), disabled: !open }}
            accessibilityLabel={`${name}${status ? `, ${t(status === 'qada' ? 'prayer.qada' : 'prayer.prayed')}` : ''}`}
            accessibilityHint={open ? undefined : t('prayer.notYet')}
            disabled={!open}
            onPress={() => {
              if (Platform.OS !== 'web') void Haptics.selectionAsync();
              toggle(dateKey, key, prayerDay);
            }}
            style={styles.item}
          >
            <View
              style={[
                styles.light,
                { borderColor: status ? colors.gold : open ? colors.primary : colors.border },
                status && { backgroundColor: colors.gold, boxShadow: `0 0 14px ${colors.gold}80` },
                !open && styles.closed,
              ]}
            >
              {status ? <Icon name={status === 'qada' ? 'rotate-ccw' : 'check'} size={20} color="#2A2412" /> : null}
            </View>
            <Typography variant="caption" color={open ? 'primary' : 'muted'} center numberOfLines={1} adjustsFontSizeToFit>{name}</Typography>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { alignItems: 'center', gap: 6, flex: 1, paddingVertical: 4 },
  light: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  closed: { borderStyle: 'dashed' },
});
