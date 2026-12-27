import React, { useEffect, useMemo, useState } from 'react';
import { AppState, BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { changeLanguage, deviceLanguage } from './src/i18n';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { IconButton } from './src/components/kit';
import { Icon, LoadingSpinner, Typography } from './src/components/ui';
import { ThemeProvider, useTheme } from './src/contexts/theme.context';
import { useToday } from './src/hooks/clock';
import type { Navigation, RouteName, Routes, ScreenProps } from './src/navigation';
import { Onboarding } from './src/screens/onboarding/Onboarding';
import { TodayScreen } from './src/screens/today/TodayScreen';
import { PrayerScreen } from './src/screens/prayer/PrayerScreen';
import { PrayerCalendarScreen } from './src/screens/prayer/PrayerCalendarScreen';
import { QiblaScreen } from './src/screens/prayer/QiblaScreen';
import { QuranScreen } from './src/screens/quran/QuranScreen';
import { QuranReaderScreen } from './src/screens/quran/QuranReaderScreen';
import { QuranSettingsScreen } from './src/screens/quran/QuranSettingsScreen';
import {
  HadithBooksScreen, HadithDetailScreen, HadithFavoritesScreen, HadithHistoryScreen, HadithListScreen, HadithRandomScreen,
  HadithScreen, HadithSearchScreen,
} from './src/screens/hadith/HadithScreens';
import { TasbeehHistoryScreen, TasbeehScreen } from './src/screens/extras/TasbeehScreen';
import { DuasScreen } from './src/screens/extras/DuasScreen';
import { IslamicCalendarScreen } from './src/screens/extras/IslamicCalendarScreen';
import { AsmaUlHusnaScreen } from './src/screens/extras/AsmaUlHusnaScreen';
import { SettingsScreen } from './src/screens/settings/SettingsScreen';
import { listenForPrayed, syncReminders } from './src/services/notification.service';
import { useHadithStore } from './src/stores/hadith.store';
import { usePrayerStore } from './src/stores/prayer.store';
import { todayReading, useQuranStore } from './src/stores/quran.store';
import { useTasbeehStore } from './src/stores/tasbeeh.store';
import { useUserStore } from './src/stores/user.store';

const SCREENS: { [Name in RouteName]: React.ComponentType<ScreenProps<Name>> } = {
  Home: TodayScreen,
  Prayer: PrayerScreen,
  Quran: QuranScreen,
  Hadith: HadithScreen,
  Qibla: QiblaScreen,
  PrayerCalendar: PrayerCalendarScreen,
  QuranReader: QuranReaderScreen,
  QuranSettings: QuranSettingsScreen,
  HadithBooks: HadithBooksScreen,
  HadithList: HadithListScreen,
  HadithDetail: HadithDetailScreen,
  HadithFavorites: HadithFavoritesScreen,
  HadithHistory: HadithHistoryScreen,
  HadithRandom: HadithRandomScreen,
  HadithSearch: HadithSearchScreen,
  Tasbeeh: TasbeehScreen,
  TasbeehHistory: TasbeehHistoryScreen,
  Duas: DuasScreen,
  IslamicCalendar: IslamicCalendarScreen,
  AsmaUlHusna: AsmaUlHusnaScreen,
  Settings: SettingsScreen,
};

const TABS = [
  { name: 'Home', icon: 'home', label: 'today.title' },
  { name: 'Prayer', icon: 'mosque', label: 'tabs.prayer' },
  { name: 'Quran', icon: 'book-open', label: 'tabs.quran' },
  { name: 'Hadith', icon: 'book', label: 'tabs.hadith' },
] as const;
type Tab = (typeof TABS)[number]['name'];
const isTab = (name: RouteName): name is Tab => TABS.some((tab) => tab.name === name);

interface Entry {
  id: number;
  name: RouteName;
  params: Routes[RouteName];
}
let nextId = 1;

function AppShell() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('Home');
  const [visited, setVisited] = useState<Tab[]>(['Home']);
  const [stack, setStack] = useState<Entry[]>([]);

  const navigation = useMemo<Navigation>(
    () => ({
      navigate: (...args) => {
        const [name, params] = args as [RouteName, Routes[RouteName]];
        if (isTab(name)) {
          setTab(name);
          setVisited((current) => (current.includes(name) ? current : [...current, name]));
          setStack([]);
        } else {
          setStack((current) => [...current, { id: nextId++, name, params }]);
        }
      },
      goBack: () => setStack((current) => current.slice(0, -1)),
    }),
    []
  );

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 0) navigation.goBack();
      else if (tab !== 'Home') setTab('Home');
      else return false;
      return true;
    });
    return () => subscription.remove();
  }, [navigation, stack.length, tab]);

  useReminders();

  const render = (name: RouteName, params: Routes[RouteName]) => {
    const Component = SCREENS[name] as React.ComponentType<ScreenProps>;
    return (
      <ErrorBoundary onRetry={isTab(name) ? undefined : navigation.goBack}>
        <Component navigation={navigation} params={params} />
      </ErrorBoundary>
    );
  };
  // Screens underneath stay mounted but hidden, so going back finds them exactly as they were.
  return (
    <View style={styles.flex}>
      <Layer visible={stack.length === 0}>
        <View style={[styles.top, { borderBottomColor: colors.divider }]}>
          <Brand />
          <Typography variant="h4" style={styles.flex}>Imaan Rising</Typography>
          <IconButton icon="settings" label={t('settings.title')} onPress={() => navigation.navigate('Settings')} />
        </View>
        <View style={styles.flex}>
          {TABS.filter(({ name }) => visited.includes(name)).map(({ name }) => (
            <Layer key={name} visible={name === tab}>{render(name, undefined)}</Layer>
          ))}
        </View>
        <View accessibilityRole="tablist" style={[styles.tabs, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 8) }]}>
          {TABS.map(({ name, icon, label }) => (
            <Pressable key={name} accessibilityRole="tab" accessibilityLabel={t(label)} accessibilityState={{ selected: name === tab }} onPress={() => navigation.navigate(name)} style={styles.tab}>
              <Icon name={icon} size={22} color={name === tab ? colors.primary : colors.textMuted} />
              <Typography variant="caption" bold={name === tab} color={name === tab ? 'accent' : 'muted'} numberOfLines={1}>{t(label)}</Typography>
            </Pressable>
          ))}
        </View>
      </Layer>
      {stack.map((entry, index) => (
        <Layer key={entry.id} visible={index === stack.length - 1}>{render(entry.name, entry.params)}</Layer>
      ))}
    </View>
  );
}

/** A hidden screen keeps its full size: collapsing it makes iOS forget how far it was scrolled. */
function Layer({ visible, children }: { visible: boolean; children: React.ReactNode }) {
  return (
    <View aria-hidden={!visible} pointerEvents={visible ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, !visible && styles.hidden]}>
      {children}
    </View>
  );
}

/** Rebuilds the reminders whenever something they depend on changes, and each time the app is opened. */
function useReminders() {
  const settings = useUserStore((state) => state.settings);
  const { log, pauses } = usePrayerStore();
  const quran = useQuranStore();
  const today = useToday();
  const readingDone = todayReading(quran, today).done;
  useEffect(syncReminders, [settings, log, pauses, quran.pauses, readingDone, today]);
  useEffect(() => {
    const stop = listenForPrayed();
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && syncReminders());
    return () => {
      stop();
      subscription.remove();
    };
  }, []);
}

function Brand() {
  const { colors } = useTheme();
  return (
    <View style={[styles.brand, { backgroundColor: colors.primary }]}>
      <Icon name="moon" size={18} color={colors.gold} />
    </View>
  );
}

const STORES = [useUserStore, usePrayerStore, useQuranStore, useTasbeehStore, useHadithStore];
/** Nothing is drawn, and nothing can be overwritten, before the saved data has been read. */
const useHydrated = () => {
  const [ready, setReady] = useState(() => STORES.every((store) => store.persist.hasHydrated()));
  useEffect(() => {
    const check = () => setReady(STORES.every((store) => store.persist.hasHydrated()));
    const stops = STORES.map((store) => store.persist.onFinishHydration(check));
    check();
    // A damaged save must not lock anyone out of the app.
    const timer = setTimeout(() => setReady(true), 4000);
    return () => {
      stops.forEach((stop) => stop());
      clearTimeout(timer);
    };
  }, []);
  return ready;
};

function Root() {
  const { colors, isDark } = useTheme();
  const { settings, update } = useUserStore();
  const hydrated = useHydrated();
  const [fontsLoaded, fontError] = useFonts({ AmiriQuran_400Regular });
  const { hasCompletedOnboarding, language } = settings;

  // A new user starts in the phone's language.
  useEffect(() => {
    if (hydrated && !useUserStore.getState().settings.hasCompletedOnboarding) update({ language: deviceLanguage() });
  }, [hydrated, update]);
  useEffect(() => {
    if (hydrated) void changeLanguage(language);
  }, [hydrated, language]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.flex, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {!hydrated || !(fontsLoaded || fontError) ? (
        <View style={styles.loading}><LoadingSpinner /></View>
      ) : hasCompletedOnboarding ? <AppShell /> : <Onboarding />}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ErrorBoundary><Root /></ErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // In a browser display:none is what takes a hidden screen out of the Tab order, and scrolling survives it.
  hidden: Platform.OS === 'web' ? { display: 'none' } : { opacity: 0 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 20, paddingRight: 10, paddingVertical: 8, borderBottomWidth: 1 },
  brand: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 3, minHeight: 44, justifyContent: 'center' },
});
