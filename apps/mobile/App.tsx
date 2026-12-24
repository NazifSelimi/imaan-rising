import { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import "./src/i18n";
import { ThemeProvider, useTheme } from "./src/contexts/theme.context";
import { OnboardingNavigator } from "./src/screens/onboarding/OnboardingNavigator";
import { PrayerTimesScreen } from "./src/screens/prayer/PrayerTimesScreen";
import { QiblaScreen } from "./src/screens/prayer/QiblaScreen";
import { QuranHomeScreen } from "./src/screens/quran/QuranHomeScreen";
import { QuranReaderScreen } from "./src/screens/quran/QuranReaderScreen";
import { HadithHomeScreen } from "./src/screens/hadith/HadithHomeScreen";
import { HadithBooksScreen } from "./src/screens/hadith/HadithBooksScreen";
import { HadithListScreen } from "./src/screens/hadith/HadithListScreen";
import { HadithDetailScreen } from "./src/screens/hadith/HadithDetailScreen";
import { TasbeehScreen } from "./src/screens/extras/TasbeehScreen";
import { DuasScreen } from "./src/screens/extras/DuasScreen";
import { IslamicCalendarScreen } from "./src/screens/extras/IslamicCalendarScreen";
import { AsmaUlHusnaScreen } from "./src/screens/extras/AsmaUlHusnaScreen";
import {
  HadithFavoritesScreen,
  HadithHistoryScreen,
  HadithRandomScreen,
  HadithSearchScreen,
  PrayerCalendarScreen,
  QuranSettingsScreen,
  SettingsScreen,
  TasbeehHistoryScreen,
} from "./src/screens/support/SecondaryScreens";
import { Icon } from "./src/components/ui";
import { useUserStore } from "./src/stores/user.store";
import { syncPrayerNotifications } from "./src/services/notification.service";

type RouteName =
  | "Home"
  | "Prayer"
  | "Qibla"
  | "PrayerCalendar"
  | "Quran"
  | "QuranReader"
  | "QuranSettings"
  | "Hadith"
  | "HadithBooks"
  | "HadithList"
  | "HadithDetail"
  | "HadithFavorites"
  | "HadithRandom"
  | "HadithSearch"
  | "HadithHistory"
  | "Tasbeeh"
  | "TasbeehHistory"
  | "Duas"
  | "IslamicCalendar"
  | "AsmaUlHusna"
  | "Settings";

type RouteEntry = {
  name: RouteName;
  params?: Record<string, unknown>;
};

const ROOT_TABS: RouteName[] = ["Home", "Prayer", "Quran", "Hadith"];
const TAB_META: Record<RouteName, { icon: string }> = {
  Home: { icon: "home" },
  Prayer: { icon: "compass" },
  Quran: { icon: "book-open" },
  Hadith: { icon: "book" },
  Settings: { icon: "settings" },
  Qibla: { icon: "compass" },
  PrayerCalendar: { icon: "calendar" },
  QuranReader: { icon: "book-open" },
  QuranSettings: { icon: "settings" },
  HadithBooks: { icon: "book" },
  HadithList: { icon: "list" },
  HadithDetail: { icon: "book" },
  HadithFavorites: { icon: "heart" },
  HadithRandom: { icon: "shuffle" },
  HadithSearch: { icon: "search" },
  HadithHistory: { icon: "clock" },
  Tasbeeh: { icon: "star" },
  TasbeehHistory: { icon: "clock" },
  Duas: { icon: "heart" },
  IslamicCalendar: { icon: "calendar" },
  AsmaUlHusna: { icon: "grid" },
};

const SETTINGS_HEADER_COPY = {
  en: {
    title: "Settings",
    subtitle: "Language, appearance, and app preferences",
  },
  sq: {
    title: "Cilësimet",
    subtitle: "Gjuha, pamja dhe preferencat e aplikacionit",
  },
  mk: {
    title: "Подесувања",
    subtitle: "Јазик, изглед и преференции на апликацијата",
  },
  tr: {
    title: "Ayarlar",
    subtitle: "Dil, görünüm ve uygulama tercihleri",
  },
  de: {
    title: "Einstellungen",
    subtitle: "Sprache, Darstellung und App-Einstellungen",
  },
  bs: {
    title: "Postavke",
    subtitle: "Jezik, izgled i postavke aplikacije",
  },
} as const;

function AppBrandMark() {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.brandMark,
        {
          backgroundColor: colors.primary,
          shadowColor: colors.primaryDark ?? colors.primary,
        },
      ]}
    >
      <View style={[styles.brandInnerRing, { borderColor: "rgba(255,255,255,0.28)" }]} />
      <View style={[styles.brandCrescentOuter, { backgroundColor: colors.backgroundSecondary }]} />
      <View style={[styles.brandCrescentInner, { backgroundColor: colors.primary }]} />
      <View style={[styles.brandStar, { backgroundColor: colors.gold }]} />
    </View>
  );
}

function AppShell() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    settings,
    hasCompletedOnboarding,
    initializeStore,
    completeOnboarding,
  } = useUserStore();
  const [stack, setStack] = useState<RouteEntry[]>([{ name: "Home" }]);
  const notificationSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    void initializeStore();
  }, [initializeStore]);

  useEffect(() => {
    if (!hasCompletedOnboarding && !settings.hasCompletedOnboarding) {
      return;
    }

    const signature = JSON.stringify({
      language: settings.language,
      enabled: settings.prayerNotificationsEnabled,
      minutes: settings.notificationMinutesBefore,
      sound: settings.adhanSoundEnabled ?? true,
      method: settings.prayerCalculationMethod,
      location: settings.location
        ? {
            lat: settings.location.latitude,
            lng: settings.location.longitude,
            city: settings.location.city,
            country: settings.location.country,
            method: settings.location.calculationMethod,
          }
        : null,
    });

    if (notificationSignatureRef.current === signature) {
      return;
    }

    notificationSignatureRef.current = signature;

    void syncPrayerNotifications(settings).catch((error) => {
      console.error("[ImaanRising] Failed to sync prayer notifications:", error);
    });
  }, [
    hasCompletedOnboarding,
    settings.hasCompletedOnboarding,
    settings.language,
    settings.location,
    settings.notificationMinutesBefore,
    settings.prayerCalculationMethod,
    settings.prayerNotificationsEnabled,
    settings.adhanSoundEnabled,
  ]);

  const currentRoute = stack[stack.length - 1];

  const navigation = useMemo(
    () => ({
      navigate: (name: RouteName, params?: Record<string, unknown>) => {
        if (ROOT_TABS.includes(name)) {
          setStack([{ name }]);
          return;
        }

        setStack((current) => [...current, { name, params }]);
      },
      goBack: () => {
        setStack((current) => (current.length > 1 ? current.slice(0, -1) : current));
      },
      replace: (name: RouteName, params?: Record<string, unknown>) => {
        setStack((current) => [...current.slice(0, -1), { name, params }]);
      },
    }),
    []
  );

  if (!hasCompletedOnboarding && !settings.hasCompletedOnboarding) {
    return <OnboardingNavigator onComplete={completeOnboarding} />;
  }

  const renderCurrentScreen = () => {
    switch (currentRoute.name) {
      case "Home":
        return <HomeScreen navigation={navigation} />;
      case "Prayer":
        return <PrayerTimesScreen navigation={navigation} />;
      case "Qibla":
        return <QiblaScreen navigation={navigation} />;
      case "PrayerCalendar":
        return <PrayerCalendarScreen navigation={navigation} />;
      case "Quran":
        return <QuranHomeScreen navigation={navigation} />;
      case "QuranReader":
        return <QuranReaderScreen navigation={navigation} route={{ params: currentRoute.params as any }} />;
      case "QuranSettings":
        return <QuranSettingsScreen navigation={navigation} />;
      case "Hadith":
        return <HadithHomeScreen navigation={navigation} />;
      case "HadithBooks":
        return <HadithBooksScreen navigation={navigation} route={{ params: currentRoute.params as any }} />;
      case "HadithList":
        return <HadithListScreen navigation={navigation} route={{ params: currentRoute.params as any }} />;
      case "HadithDetail":
        return <HadithDetailScreen navigation={navigation} route={{ params: currentRoute.params as any }} />;
      case "HadithFavorites":
        return <HadithFavoritesScreen navigation={navigation} />;
      case "HadithRandom":
        return <HadithRandomScreen navigation={navigation} />;
      case "HadithSearch":
        return <HadithSearchScreen navigation={navigation} />;
      case "HadithHistory":
        return <HadithHistoryScreen navigation={navigation} />;
      case "Tasbeeh":
        return <TasbeehScreen navigation={navigation} />;
      case "TasbeehHistory":
        return <TasbeehHistoryScreen navigation={navigation} />;
      case "Duas":
        return <DuasScreen navigation={navigation} />;
      case "IslamicCalendar":
        return <IslamicCalendarScreen navigation={navigation} />;
      case "AsmaUlHusna":
        return <AsmaUlHusnaScreen navigation={navigation} />;
      case "Settings":
        return <SettingsScreen key={`settings-${settings.language}`} navigation={navigation} />;
      default:
        return <PlaceholderScreen title={currentRoute.name} navigation={navigation} />;
    }
  };

  const showTabBar = ROOT_TABS.includes(currentRoute.name);
  const showShellHeader = ROOT_TABS.includes(currentRoute.name) || currentRoute.name === "Settings";
  const settingsHeaderCopy = SETTINGS_HEADER_COPY[settings.language] ?? SETTINGS_HEADER_COPY.en;
  const tabLabels: Record<RouteName, string> = {
    Home: t("common.home"),
    Prayer: t("tabs.prayer"),
    Quran: t("tabs.quran"),
    Hadith: t("tabs.hadith"),
    Settings: t("common.settings"),
    Qibla: t("prayer.qibla.title"),
    PrayerCalendar: t("calendar.title"),
    QuranReader: t("quran.title"),
    QuranSettings: t("quran.settings.title"),
    HadithBooks: t("hadith.books"),
    HadithList: t("hadith.collections"),
    HadithDetail: t("hadith.title"),
    HadithFavorites: t("hadith.favorite"),
    HadithRandom: t("hadith.random"),
    HadithSearch: t("hadith.search"),
    HadithHistory: t("hadith.history"),
    Tasbeeh: t("tasbeeh.title"),
    TasbeehHistory: t("tasbeeh.history"),
    Duas: t("duas.title"),
    IslamicCalendar: t("calendar.title"),
    AsmaUlHusna: t("names.title"),
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ExpoStatusBar style={colors.background === "#121212" ? "light" : "dark"} />
      <StatusBar
        barStyle={colors.background === "#121212" ? "light-content" : "dark-content"}
      />
      <View style={styles.container}>
        {showShellHeader ? (
          <View
            style={[
              styles.shellHeader,
              {
                backgroundColor: colors.background,
                borderBottomColor: colors.divider,
                paddingTop: 6,
              },
            ]}
          >
            <View style={styles.shellHeaderContent}>
              {currentRoute.name === "Settings" ? (
                <>
                  <View style={styles.settingsHeaderLead}>
                    <Pressable
                      onPress={() => navigation.goBack()}
                      style={[styles.headerIconButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                    >
                      <Icon name="arrow-left" size="sm" color={colors.text} />
                    </Pressable>
                    <View style={styles.shellBrandText}>
                      <Text style={[styles.shellBrandName, { color: colors.text }]}>{settingsHeaderCopy.title}</Text>
                      <Text style={[styles.shellBrandSubtitle, { color: colors.textSecondary }]}>
                        {settingsHeaderCopy.subtitle}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.headerSpacer} />
                </>
              ) : (
                <>
                  <View style={styles.shellBrandBlock}>
                    <AppBrandMark />
                    <View style={styles.shellBrandText}>
                      <Text style={[styles.shellBrandName, { color: colors.text }]}>{t("common.appName")}</Text>
                      <Text style={[styles.shellBrandSubtitle, { color: colors.textSecondary }]}>
                        {currentRoute.name === "Home" ? t("onboarding.welcome.description") : tabLabels[currentRoute.name]}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => navigation.navigate("Settings")}
                    style={[styles.headerIconButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                  >
                    <Icon name="settings" size="sm" color={colors.text} />
                  </Pressable>
                </>
              )}
            </View>
          </View>
        ) : null}

        <View style={styles.screen}>{renderCurrentScreen()}</View>
        {showTabBar ? (
          <View
            style={[
              styles.tabBar,
              {
                borderTopColor: colors.border,
                backgroundColor: colors.card,
                paddingBottom: Math.max(insets.bottom - 12, 6),
              },
            ]}
          >
            {ROOT_TABS.map((tab) => (
              <Pressable
                key={tab}
                onPress={() => navigation.navigate(tab)}
                style={[
                  styles.tabButton,
                  currentRoute.name === tab && { backgroundColor: colors.backgroundSecondary },
                ]}
              >
                <Icon
                  name={TAB_META[tab].icon}
                  size="sm"
                  color={currentRoute.name === tab ? colors.primary : colors.textSecondary}
                />
                <Text style={[styles.tabLabel, { color: currentRoute.name === tab ? colors.primary : colors.textSecondary }]}>
                  {tabLabels[tab]}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

function HomeScreen({
  navigation,
}: {
  navigation: { navigate: (name: RouteName, params?: Record<string, unknown>) => void };
}) {
  const { colors } = useTheme();
  const { t } = useTranslation();

  const sections = [
    {
      title: t("tabs.prayer"),
      description: t("appShell.homeCards.prayer"),
      action: () => navigation.navigate("Prayer"),
    },
    {
      title: t("tabs.quran"),
      description: t("appShell.homeCards.quran"),
      action: () => navigation.navigate("Quran"),
    },
    {
      title: t("tabs.hadith"),
      description: t("appShell.homeCards.hadith"),
      action: () => navigation.navigate("Hadith"),
    },
    {
      title: t("tasbeeh.title"),
      description: t("appShell.homeCards.tasbeeh"),
      action: () => navigation.navigate("Tasbeeh"),
    },
    {
      title: t("duas.title"),
      description: t("appShell.homeCards.duas"),
      action: () => navigation.navigate("Duas"),
    },
    {
      title: t("calendar.title"),
      description: t("appShell.homeCards.calendar"),
      action: () => navigation.navigate("IslamicCalendar"),
    },
    {
      title: t("names.title"),
      description: t("appShell.homeCards.names"),
      action: () => navigation.navigate("AsmaUlHusna"),
    },
  ];

  return (
    <ScrollView
      contentContainerStyle={[
        styles.homeContent,
        { backgroundColor: colors.background },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.grid}>
        {sections.map((section) => (
          <Pressable
            key={section.title}
            onPress={section.action}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>{section.title}</Text>
            <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
              {section.description}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function PlaceholderScreen({
  title,
  navigation,
}: {
  title: string;
  navigation: { goBack: () => void };
}) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.placeholder, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        This route is queued next as I continue restoring the archived implementation.
      </Text>
      <Pressable
        onPress={navigation.goBack}
        style={[styles.primaryButton, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.primaryButtonText}>Go back</Text>
      </Pressable>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  shellHeader: {
    borderBottomWidth: 1,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  shellHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  shellBrandBlock: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 14,
  },
  settingsHeaderLead: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 14,
  },
  shellBrandText: {
    flex: 1,
    gap: 2,
  },
  headerSpacer: {
    width: 42,
    height: 42,
  },
  shellBrandName: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  shellBrandSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "600",
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  brandInnerRing: {
    position: "absolute",
    width: 32,
    height: 32,
    borderRadius: 12,
    borderWidth: 1,
  },
  brandCrescentOuter: {
    position: "absolute",
    width: 17,
    height: 17,
    borderRadius: 8.5,
    left: 12,
    top: 12,
  },
  brandCrescentInner: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    left: 16,
    top: 13.5,
  },
  brandStar: {
    position: "absolute",
    width: 5,
    height: 5,
    borderRadius: 2.5,
    right: 11,
    top: 13,
  },
  headerIconButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  screen: {
    flex: 1,
  },
  homeContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 72,
    gap: 20,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  grid: {
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    borderRadius: 999,
    minHeight: 47,
    paddingTop: 8,
    paddingBottom: 4,
    alignItems: "center",
    gap: 3,
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 14,
  },
  primaryButton: {
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
