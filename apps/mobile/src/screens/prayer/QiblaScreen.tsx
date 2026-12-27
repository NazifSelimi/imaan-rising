import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useTranslation } from 'react-i18next';
import { Button, Typography } from '@/src/components/ui';
import { placeName } from '@/src/components/CityPicker';
import { Panel, Screen } from '@/src/components/kit';
import { useTheme } from '@/src/contexts/theme.context';
import { kaabaDistance, qiblaBearing, turn } from '@/src/lib/qibla';
import type { ScreenProps } from '@/src/navigation';
import { useUserStore } from '@/src/stores/user.store';

export function QiblaScreen({ navigation }: ScreenProps<'Qibla'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { location, language } = useUserStore((state) => state.settings);
  const [heading, setHeading] = useState<{ degrees: number; accuracy: number } | null>(null);
  const [compass, setCompass] = useState<'starting' | 'on' | 'off'>('starting');
  const angle = useRef(new Animated.Value(0)).current;
  const shown = useRef(0);

  useEffect(() => {
    let active = true;
    let subscription: Location.LocationSubscription | undefined;
    // Computers and some phones have no compass: the bearing is still shown without one.
    const giveUp = setTimeout(() => active && setCompass((state) => (state === 'starting' ? 'off' : state)), 4000);
    (async () => {
      if (Platform.OS === 'web') return setCompass('off');
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return active && setCompass('off');
      const watch = await Location.watchHeadingAsync(({ trueHeading, magHeading, accuracy }) => {
        if (!active) return;
        setCompass('on');
        setHeading({ degrees: trueHeading >= 0 ? trueHeading : magHeading, accuracy });
      });
      if (active) subscription = watch;
      else watch.remove();
    })().catch(() => active && setCompass('off'));
    return () => {
      active = false;
      clearTimeout(giveUp);
      subscription?.remove();
    };
  }, []);

  const bearing = location ? qiblaBearing(location) : 0;
  const rotation = turn(heading?.degrees ?? 0, bearing);
  const facing = compass === 'on' && Math.abs(rotation) <= 5;

  useEffect(() => {
    // Always turn the short way round instead of spinning at ±180°.
    shown.current += turn(shown.current, rotation);
    Animated.timing(angle, { toValue: shown.current, duration: 160, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [angle, rotation]);
  useEffect(() => {
    if (facing) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [facing]);

  if (!location) {
    return (
      <Screen title={t('prayer.qibla.title')} onBack={navigation.goBack}>
        <Typography>{t('today.chooseCityHelp')}</Typography>
        <Button onPress={() => navigation.navigate('Settings')}>{t('today.chooseCity')}</Button>
      </Screen>
    );
  }
  const color = facing ? colors.gold : colors.primary;
  return (
    <Screen title={t('prayer.qibla.title')} subtitle={placeName(location, language)} onBack={navigation.goBack}>
      <View style={[styles.dial, { borderColor: color, backgroundColor: colors.card }]}>
        <View style={[styles.north, { transform: [{ rotate: `${-(heading?.degrees ?? 0)}deg` }] }]}>
          <Typography variant="label" color="muted" center>{t('qibla.north')}</Typography>
        </View>
        <Animated.View style={[styles.needle, { transform: [{ rotate: angle.interpolate({ inputRange: [-3600, 3600], outputRange: ['-3600deg', '3600deg'] }) }] }]}>
          <View style={[styles.kaaba, { borderColor: color }]}><View style={styles.band} /></View>
          <View style={[styles.stem, { backgroundColor: color }]} />
        </Animated.View>
      </View>
      <Typography variant="h3" center color={facing ? 'gold' : 'primary'}>
        {compass === 'off' ? t('prayer.qibla.degrees', { degrees: Math.round(bearing) }) : t(facing ? 'prayer.qibla.facing' : 'prayer.qibla.notFacing')}
      </Typography>
      <Panel>
        <Typography color="secondary" center>
          {compass === 'off' ? '' : `${t('prayer.qibla.degrees', { degrees: Math.round(bearing) })} · `}{t('prayer.qibla.distance', { distance: kaabaDistance(location) })}
        </Typography>
        {compass === 'off' ? <Typography variant="bodySmall" color="muted" center>{t('qibla.magnetometerUnavailable')}</Typography> : null}
        {compass === 'on' && (heading?.accuracy ?? 3) < 2 ? <Typography variant="bodySmall" color="muted" center>{t('qibla.calibrationTip')}</Typography> : null}
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dial: { width: 280, height: 280, borderRadius: 140, borderWidth: 3, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  north: { position: 'absolute', width: 40, height: 262 },
  needle: { position: 'absolute', height: 200, alignItems: 'center', gap: 6 },
  kaaba: { width: 32, height: 32, borderRadius: 4, borderWidth: 2, backgroundColor: '#111111', paddingTop: 6 },
  band: { height: 4, backgroundColor: '#D4AF37' },
  stem: { width: 5, height: 60, borderRadius: 3 },
});
