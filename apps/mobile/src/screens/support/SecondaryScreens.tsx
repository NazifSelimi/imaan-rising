import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/src/contexts/theme.context';
import { useQuranStore } from '@/src/stores/quran.store';
import { useHadithStore } from '@/src/stores/hadith.store';
import { usePrayerStore } from '@/src/stores/prayer.store';
import { useTasbeehStore } from '@/src/stores/tasbeeh.store';
import { useUserStore } from '@/src/stores/user.store';
import { useLocation } from '@/src/hooks';
import * as HadithService from '@/src/services/hadith.service';
import { QuranService } from '@/src/services/quran.service';
import { PrayerService } from '@/src/services/prayer.service';
import { sendTestPrayerNotification } from '@/src/services/notification.service';
import { CALCULATION_METHODS, findNearestPresetCity, PRESET_CITIES, RECITERS } from '@/src/constants';
import { Button, Card, ContentNotice, Icon, LoadingSpinner, SearchInput, Typography } from '@/src/components/ui';
import type { Hadith, QuranTranslation, SupportedLanguage, CalculationMethod } from '@/src/types';

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 120 },
  section: { marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { marginBottom: 12 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  empty: { paddingVertical: 48, alignItems: 'center' },
  search: { marginHorizontal: 20, marginBottom: 16 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, maxWidth: '100%' },
  actionButton: { flexGrow: 1, minWidth: 140 },
  methodChip: { width: '100%', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 },
  methodName: { marginBottom: 4 },
  locationSearch: { marginBottom: 12 },
  cityCard: { marginBottom: 8 },
  cityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cityInfo: { flex: 1, paddingRight: 12 },
  prayerCalendarNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  prayerCalendarSummaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  prayerCalendarSummaryBlock: { flex: 1 },
  prayerCalendarLegend: { alignItems: 'flex-end', gap: 6 },
  prayerCalendarLegendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  prayerCalendarLegendDot: { width: 10, height: 10, borderRadius: 5 },
  prayerCalendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  prayerCalendarWeekday: {
    width: '14.285%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
  },
  prayerCalendarCell: {
    width: '14.285%',
    minHeight: 58,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  prayerCalendarMiniDots: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 4,
    marginBottom: 4,
  },
  prayerCalendarMiniDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  prayerCalendarCellEmpty: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  prayerCalendarTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
});

const SETTINGS_COPY: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    profile: 'Profile',
    profileLanguage: 'Language: {{value}}',
    profileTheme: 'Theme: {{value}}',
    profileLocation: 'Location: {{value}}',
    notSet: 'Not set',
    location: 'Location',
    locationHelp: 'Choose the closest city for more accurate prayer times.',
    useCurrentLocation: 'Use Current Location',
    searchCity: 'Search city',
    language: 'Language',
    appearance: 'Appearance',
    calculationMethod: 'Prayer Calculation',
    calculationMethodHelp: 'Adjust this if local mosque times differ from the default calculation.',
    notifications: 'Prayer Notifications',
    notificationsHelp: 'Receive on-device reminders before each prayer using your selected city and method.',
    notificationsOn: 'Notifications On',
    notificationsOff: 'Notifications Off',
    adhanSound: 'Adhan Sound',
    adhanSoundOn: 'Sound On',
    adhanSoundOff: 'Silent',
    testNotification: 'Send Test Reminder',
    moreSection: 'More',
    resetButton: 'Reset Settings',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
  },
  sq: {
    profile: 'Profili',
    profileLanguage: 'Gjuha: {{value}}',
    profileTheme: 'Tema: {{value}}',
    profileLocation: 'Vendndodhja: {{value}}',
    notSet: 'E papërcaktuar',
    location: 'Vendndodhja',
    locationHelp: 'Zgjidhni qytetin më të afërt për kohë më të sakta të namazit.',
    useCurrentLocation: 'Përdor Vendndodhjen Aktuale',
    searchCity: 'Kërko qytet',
    language: 'Gjuha',
    appearance: 'Pamja',
    calculationMethod: 'Metoda e Përllogaritjes',
    calculationMethodHelp: 'Ndryshojeni këtë nëse koha e xhamisë lokale ndryshon nga përllogaritja bazë.',
    notifications: 'Njoftimet e Namazit',
    notificationsHelp: 'Merr njoftime në pajisje para çdo namazi sipas qytetit dhe metodës së zgjedhur.',
    notificationsOn: 'Njoftimet Aktive',
    notificationsOff: 'Njoftimet Joaktive',
    adhanSound: 'Zëri i Ezanit',
    adhanSoundOn: 'Me Zë',
    adhanSoundOff: 'Pa Zë',
    testNotification: 'Dërgo Kujtesë Testuese',
    moreSection: 'Më shumë',
    resetButton: 'Rivendos Cilësimet',
    themeSystem: 'Sistemi',
    themeLight: 'E Ndritshme',
    themeDark: 'E Errët',
  },
  mk: {
    profile: 'Профил',
    profileLanguage: 'Јазик: {{value}}',
    profileTheme: 'Тема: {{value}}',
    profileLocation: 'Локација: {{value}}',
    notSet: 'Не е поставено',
    location: 'Локација',
    locationHelp: 'Изберете го најблискиот град за попрецизни времиња на намаз.',
    useCurrentLocation: 'Користи Тековна Локација',
    searchCity: 'Пребарај град',
    language: 'Јазик',
    appearance: 'Изглед',
    calculationMethod: 'Метод на Пресметување',
    calculationMethodHelp: 'Прилагодете го ова ако времињата во локалната џамија се разликуваат од основната пресметка.',
    notifications: 'Известувања за Намаз',
    notificationsHelp: 'Добивај потсетници на уредот пред секој намаз според избраниот град и метод.',
    notificationsOn: 'Известувањата се Вклучени',
    notificationsOff: 'Известувањата се Исклучени',
    adhanSound: 'Звук на Езан',
    adhanSoundOn: 'Со Звук',
    adhanSoundOff: 'Без Звук',
    testNotification: 'Испрати Тест Потсетник',
    moreSection: 'Повеќе',
    resetButton: 'Ресетирај Подесувања',
    themeSystem: 'Системска',
    themeLight: 'Светла',
    themeDark: 'Темна',
  },
  tr: {
    profile: 'Profil',
    profileLanguage: 'Dil: {{value}}',
    profileTheme: 'Tema: {{value}}',
    profileLocation: 'Konum: {{value}}',
    notSet: 'Ayarlanmadı',
    location: 'Konum',
    locationHelp: 'Daha doğru namaz vakitleri için en yakın şehri seçin.',
    useCurrentLocation: 'Mevcut Konumu Kullan',
    searchCity: 'Şehir ara',
    language: 'Dil',
    appearance: 'Görünüm',
    calculationMethod: 'Hesaplama Yöntemi',
    calculationMethodHelp: 'Yerel cami vakitleri varsayılan hesaptan farklıysa bunu değiştirin.',
    notifications: 'Namaz Bildirimleri',
    notificationsHelp: 'Seçtiğiniz şehir ve yönteme göre her namazdan önce cihaz bildirimi alın.',
    notificationsOn: 'Bildirimler Açık',
    notificationsOff: 'Bildirimler Kapalı',
    adhanSound: 'Ezan Sesi',
    adhanSoundOn: 'Ses Açık',
    adhanSoundOff: 'Sessiz',
    testNotification: 'Test Hatırlatması Gönder',
    moreSection: 'Daha Fazla',
    resetButton: 'Ayarları Sıfırla',
    themeSystem: 'Sistem',
    themeLight: 'Açık',
    themeDark: 'Koyu',
  },
  de: {
    profile: 'Profil',
    profileLanguage: 'Sprache: {{value}}',
    profileTheme: 'Design: {{value}}',
    profileLocation: 'Standort: {{value}}',
    notSet: 'Nicht festgelegt',
    location: 'Standort',
    locationHelp: 'Wähle die nächstgelegene Stadt für genauere Gebetszeiten.',
    useCurrentLocation: 'Aktuellen Standort Verwenden',
    searchCity: 'Stadt suchen',
    language: 'Sprache',
    appearance: 'Darstellung',
    calculationMethod: 'Berechnungsmethode',
    calculationMethodHelp: 'Passe dies an, wenn die Zeiten deiner örtlichen Moschee von der Standardberechnung abweichen.',
    notifications: 'Gebetsbenachrichtigungen',
    notificationsHelp: 'Erhalte Geräte-Erinnerungen vor jedem Gebet basierend auf deiner gewählten Stadt und Methode.',
    notificationsOn: 'Benachrichtigungen An',
    notificationsOff: 'Benachrichtigungen Aus',
    adhanSound: 'Adhan-Ton',
    adhanSoundOn: 'Ton An',
    adhanSoundOff: 'Stumm',
    testNotification: 'Test-Erinnerung Senden',
    moreSection: 'Mehr',
    resetButton: 'Einstellungen Zurücksetzen',
    themeSystem: 'System',
    themeLight: 'Hell',
    themeDark: 'Dunkel',
  },
  bs: {
    profile: 'Profil',
    profileLanguage: 'Jezik: {{value}}',
    profileTheme: 'Tema: {{value}}',
    profileLocation: 'Lokacija: {{value}}',
    notSet: 'Nije postavljeno',
    location: 'Lokacija',
    locationHelp: 'Odaberite najbliži grad za preciznija vremena namaza.',
    useCurrentLocation: 'Koristi Trenutnu Lokaciju',
    searchCity: 'Pretraži grad',
    language: 'Jezik',
    appearance: 'Izgled',
    calculationMethod: 'Metoda Izračuna',
    calculationMethodHelp: 'Prilagodite ovo ako se vremena lokalne džamije razlikuju od podrazumijevanog izračuna.',
    notifications: 'Obavijesti za Namaz',
    notificationsHelp: 'Primaj podsjetnike na uređaju prije svakog namaza prema odabranom gradu i metodi.',
    notificationsOn: 'Obavijesti Uključene',
    notificationsOff: 'Obavijesti Isključene',
    adhanSound: 'Zvuk Ezana',
    adhanSoundOn: 'Zvuk Uključen',
    adhanSoundOff: 'Tiho',
    testNotification: 'Pošalji Test Podsjetnik',
    moreSection: 'Više',
    resetButton: 'Resetiraj Postavke',
    themeSystem: 'Sistemska',
    themeLight: 'Svijetla',
    themeDark: 'Tamna',
  },
};

const COUNTRY_COPY: Record<string, Record<SupportedLanguage, string>> = {
  'North Macedonia': { en: 'North Macedonia', sq: 'Maqedonia e Veriut', mk: 'Северна Македонија', tr: 'Kuzey Makedonya', de: 'Nordmazedonien', bs: 'Sjeverna Makedonija' },
  Kosovo: { en: 'Kosovo', sq: 'Kosova', mk: 'Косово', tr: 'Kosova', de: 'Kosovo', bs: 'Kosovo' },
  Albania: { en: 'Albania', sq: 'Shqipëria', mk: 'Албанија', tr: 'Arnavutluk', de: 'Albanien', bs: 'Albanija' },
  Turkey: { en: 'Turkey', sq: 'Turqia', mk: 'Турција', tr: 'Türkiye', de: 'Türkei', bs: 'Turska' },
  Germany: { en: 'Germany', sq: 'Gjermania', mk: 'Германија', tr: 'Almanya', de: 'Deutschland', bs: 'Njemačka' },
  Bosnia: { en: 'Bosnia', sq: 'Bosnja', mk: 'Босна', tr: 'Bosna', de: 'Bosnien', bs: 'Bosna' },
};

const LANGUAGE_COPY: Record<SupportedLanguage, Record<SupportedLanguage, string>> = {
  en: { en: 'English', sq: 'Albanian', mk: 'Macedonian', tr: 'Turkish', de: 'German', bs: 'Bosnian' },
  sq: { en: 'Anglisht', sq: 'Shqip', mk: 'Maqedonisht', tr: 'Turqisht', de: 'Gjermanisht', bs: 'Boshnjakisht' },
  mk: { en: 'Англиски', sq: 'Албански', mk: 'Македонски', tr: 'Турски', de: 'Германски', bs: 'Босански' },
  tr: { en: 'İngilizce', sq: 'Arnavutça', mk: 'Makedonca', tr: 'Türkçe', de: 'Almanca', bs: 'Boşnakça' },
  de: { en: 'Englisch', sq: 'Albanisch', mk: 'Mazedonisch', tr: 'Türkisch', de: 'Deutsch', bs: 'Bosnisch' },
  bs: { en: 'Engleski', sq: 'Albanski', mk: 'Makedonski', tr: 'Turski', de: 'Njemački', bs: 'Bosanski' },
};

const CALCULATION_METHOD_COPY: Record<CalculationMethod, { name: Record<SupportedLanguage, string>; description: Record<SupportedLanguage, string> }> = {
  3: {
    name: { en: 'Muslim World League', sq: 'Lidhja Botërore Islame', mk: 'Светска Муслиманска Лига', tr: 'Dünya Müslüman Birliği', de: 'Muslim World League', bs: 'Muslimanska svjetska liga' },
    description: { en: 'Fajr: 18°, Isha: 17°', sq: 'Sabahu: 18°, Jacia: 17°', mk: 'Сабах: 18°, Јација: 17°', tr: 'İmsak: 18°, Yatsı: 17°', de: 'Fadschr: 18°, Ischa: 17°', bs: 'Sabah: 18°, Jacija: 17°' },
  },
  13: {
    name: { en: 'Diyanet Presidency', sq: 'Kryesia e Dijanetit', mk: 'Претседателство на Дијанет', tr: 'Diyanet İşleri Başkanlığı', de: 'Religionsbehörde Diyanet', bs: 'Predsjedništvo Diyaneta' },
    description: { en: 'Turkish Religious Authority', sq: 'Autoriteti fetar turk', mk: 'Турски верски авторитет', tr: 'Türk Dini Otoritesi', de: 'Türkische Religionsbehörde', bs: 'Turski vjerski autoritet' },
  },
  5: {
    name: { en: 'Egyptian General Authority', sq: 'Autoriteti Egjiptian', mk: 'Египетски Генерален Авторитет', tr: 'Mısır Genel Otoritesi', de: 'Ägyptische Behörde', bs: 'Egipatska generalna uprava' },
    description: { en: 'Fajr: 19.5°, Isha: 17.5°', sq: 'Sabahu: 19.5°, Jacia: 17.5°', mk: 'Сабах: 19.5°, Јација: 17.5°', tr: 'İmsak: 19.5°, Yatsı: 17.5°', de: 'Fadschr: 19.5°, Ischa: 17.5°', bs: 'Sabah: 19.5°, Jacija: 17.5°' },
  },
  2: {
    name: { en: 'ISNA', sq: 'ISNA', mk: 'ISNA', tr: 'ISNA', de: 'ISNA', bs: 'ISNA' },
    description: { en: 'North American standard - Fajr: 15°, Isha: 15°', sq: 'Severoamerikan standard - Sabahu: 15°, Jacia: 15°', mk: 'Северноамерикански стандард - Сабах: 15°, Јација: 15°', tr: 'Kuzey Amerika standardı - İmsak: 15°, Yatsı: 15°', de: 'Nordamerika-Standard - Fadschr: 15°, Ischa: 15°', bs: 'Sjevernoamerički standard - Sabah: 15°, Jacija: 15°' },
  },
  4: {
    name: { en: 'Umm Al-Qura', sq: 'Umm Al-Qura', mk: 'Умм Ал-Кура', tr: 'Ümmü’l-Kurâ', de: 'Umm al-Qura', bs: 'Umm al-Qura' },
    description: { en: 'Makkah - Fajr: 18.5°, Isha: 90 min after Maghrib', sq: 'Mekë - Sabahu: 18.5°, Jacia: 90 min pas Akshamit', mk: 'Мека - Сабах: 18.5°, Јација: 90 мин по Акшам', tr: 'Mekke - İmsak: 18.5°, Yatsı: Akşamdan 90 dk sonra', de: 'Mekka - Fadschr: 18.5°, Ischa: 90 Min nach Maghrib', bs: 'Meka - Sabah: 18.5°, Jacija: 90 min nakon Akšama' },
  },
  1: {
    name: { en: 'University of Islamic Sciences, Karachi', sq: 'Universiteti i Shkencave Islame, Karaçi', mk: 'Универзитет за Исламски Науки, Карачи', tr: 'Karachi İslam Bilimleri Üniversitesi', de: 'Universität der Islamischen Wissenschaften, Karachi', bs: 'Univerzitet islamskih nauka u Karačiju' },
    description: { en: 'Fajr: 18°, Isha: 18°', sq: 'Sabahu: 18°, Jacia: 18°', mk: 'Сабах: 18°, Јација: 18°', tr: 'İmsak: 18°, Yatsı: 18°', de: 'Fadschr: 18°, Ischa: 18°', bs: 'Sabah: 18°, Jacija: 18°' },
  },
};

function ScreenHeader({
  title,
  subtitle,
  navigation,
}: {
  title: string;
  subtitle?: string;
  navigation: any;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-left" size="md" color={colors.text} />
      </TouchableOpacity>
      <View style={styles.headerText}>
        <Typography variant="h3">{title}</Typography>
        {subtitle ? (
          <Typography variant="caption" color="muted">
            {subtitle}
          </Typography>
        ) : null}
      </View>
    </View>
  );
}

function HadithCard({
  hadith,
  navigation,
}: {
  hadith: Hadith;
  navigation: any;
}) {
  return (
    <TouchableOpacity onPress={() => navigation.navigate('HadithDetail', { hadith })} activeOpacity={0.8}>
      <Card variant="default" padding="md" style={styles.card}>
        <Typography variant="h4">{hadith.reference}</Typography>
        <Typography variant="bodySmall" color="muted" numberOfLines={4}>
          {hadith.text}
        </Typography>
      </Card>
    </TouchableOpacity>
  );
}

function CityOption({
  city,
  isSelected,
  onSelect,
}: {
  city: (typeof PRESET_CITIES)[number];
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity onPress={onSelect} activeOpacity={0.8}>
      <Card
        variant={isSelected ? 'highlight' : 'default'}
        padding="sm"
        style={[
          styles.cityCard,
          isSelected && { borderColor: colors.primary },
        ]}
      >
        <View style={styles.cityRow}>
          <View style={styles.cityInfo}>
            <Typography variant="label">{city.name}</Typography>
            <Typography variant="caption" color="muted">
              {city.country}
            </Typography>
          </View>
          <Icon
            name={isSelected ? 'check-circle' : 'chevron-right'}
            size="sm"
            color={isSelected ? colors.primary : colors.textMuted}
          />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

export function QuranSettingsScreen({ navigation }: { navigation: any }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings, updateSettings } = useQuranStore();
  const { preferences, updateSettings: updateUserSettings } = useUserStore();
  const [availableTranslations, setAvailableTranslations] = useState<QuranTranslation[]>([]);
  const [loadingTranslations, setLoadingTranslations] = useState(true);

  useEffect(() => {
    let active = true;

    const loadTranslations = async () => {
      setLoadingTranslations(true);

      try {
        const translations = await QuranService.getAvailableTranslations();

        if (!active) {
          return;
        }

        setAvailableTranslations(
          translations.filter(
            (translation) => translation.language === preferences.language || translation.language === 'en'
          )
        );
      } catch (error) {
        console.error('[ImaanRising] Failed to load Quran translations:', error);

        if (active) {
          setAvailableTranslations([]);
        }
      } finally {
        if (active) {
          setLoadingTranslations(false);
        }
      }
    };

    void loadTranslations();

    return () => {
      active = false;
    };
  }, [preferences.language]);

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('quran.readerSettings')} navigation={navigation} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card variant="default" padding="lg" style={styles.card}>
          <View style={[styles.row, styles.section]}>
            <Typography variant="label">{t('quran.arabicFontSize')}</Typography>
            <View style={styles.actionRow}>
              <Button variant="outline" size="sm" icon="minus" onPress={() => updateSettings({ arabicFontSize: Math.max(20, settings.arabicFontSize - 2) })}>-</Button>
              <Typography variant="h4">{settings.arabicFontSize}</Typography>
              <Button variant="outline" size="sm" icon="plus" onPress={() => updateSettings({ arabicFontSize: Math.min(48, settings.arabicFontSize + 2) })}>+</Button>
            </View>
          </View>
          <View style={[styles.row, styles.section]}>
            <Typography variant="label">{t('quran.showTranslation')}</Typography>
            <Button variant={settings.showTranslation ? 'primary' : 'outline'} size="sm" onPress={() => updateSettings({ showTranslation: !settings.showTranslation })}>
              {settings.showTranslation ? t('common.done') : t('common.cancel')}
            </Button>
          </View>
          <View style={[styles.row, styles.section]}>
            <Typography variant="label">{t('quran.showTransliteration')}</Typography>
            <Button variant={settings.showTransliteration ? 'primary' : 'outline'} size="sm" onPress={() => updateSettings({ showTransliteration: !settings.showTransliteration })}>
              {settings.showTransliteration ? t('common.done') : t('common.cancel')}
            </Button>
          </View>
          <Typography variant="label" style={styles.section}>{t('quran.reciter')}</Typography>
          {RECITERS.map((reciter) => (
            <TouchableOpacity
              key={reciter.id}
              onPress={() => updateSettings({ selectedReciter: reciter.id })}
              style={[styles.chip, { backgroundColor: settings.selectedReciter === reciter.id ? colors.primary : colors.backgroundSecondary, marginBottom: 8 }]}
            >
              <Typography variant="bodySmall" style={{ color: settings.selectedReciter === reciter.id ? '#FFFFFF' : colors.text }}>
                {reciter.name}
              </Typography>
            </TouchableOpacity>
          ))}
          <Typography variant="label" style={styles.section}>{t('quran.translation')}</Typography>
          {loadingTranslations ? (
            <View style={styles.section}>
              <LoadingSpinner />
            </View>
          ) : null}
          {availableTranslations.map((translation) => (
            <TouchableOpacity
              key={translation.identifier}
              onPress={() => updateUserSettings({ quranTranslation: translation.identifier })}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    preferences.quranTranslation === translation.identifier
                      ? colors.primary
                      : colors.backgroundSecondary,
                  marginBottom: 8,
                },
              ]}
            >
              <Typography
                variant="bodySmall"
                style={{
                  color:
                    preferences.quranTranslation === translation.identifier
                      ? '#FFFFFF'
                      : colors.text,
                }}
              >
                {translation.englishName}
              </Typography>
            </TouchableOpacity>
          ))}
          {!loadingTranslations && availableTranslations.length === 0 ? (
            <Typography variant="bodySmall" color="muted">
              {t('common.noResults')}
            </Typography>
          ) : null}
          {preferences.language === 'mk' ? (
            <Typography variant="caption" color="muted" style={styles.section}>
              Macedonian Quran support is currently backend-controlled. If a dedicated Macedonian source is not available yet, the API may explicitly fall back to English.
            </Typography>
          ) : null}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export function HadithFavoritesScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { favorites } = useHadithStore();

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('support.favoritesTitle')} subtitle={t('support.savedHadith', { count: favorites.length })} navigation={navigation} />
      <FlatList
        data={favorites}
        keyExtractor={(item) => `${item.collection}-${item.id}`}
        renderItem={({ item }) => <HadithCard hadith={item} navigation={navigation} />}
        contentContainerStyle={styles.content}
        ListEmptyComponent={<View style={styles.empty}><Typography color="muted">{t('support.noFavorites')}</Typography></View>}
      />
    </SafeAreaView>
  );
}

export function HadithHistoryScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const history = useHadithStore((state) => state.readingHistory);

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('support.historyTitle')} subtitle={t('support.recentReads', { count: history.length })} navigation={navigation} />
      <FlatList
        data={history}
        keyExtractor={(item) => `${item.collection}-${item.hadithId}-${item.readAt}`}
        renderItem={({ item }) =>
          item.hadith ? <HadithCard hadith={item.hadith} navigation={navigation} /> : null
        }
        contentContainerStyle={styles.content}
        ListEmptyComponent={<View style={styles.empty}><Typography color="muted">{t('support.noReadingHistory')}</Typography></View>}
      />
    </SafeAreaView>
  );
}

export function HadithRandomScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [hadith, setHadith] = useState<Hadith | null>(null);
  const [loading, setLoading] = useState(true);

  const loadRandom = async () => {
    setLoading(true);
    try {
      setHadith(await HadithService.getRandomHadith());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRandom();
  }, []);

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('support.randomHadithTitle')} navigation={navigation} />
      <View style={styles.content}>
        {loading ? <LoadingSpinner /> : hadith ? <HadithCard hadith={hadith} navigation={navigation} /> : null}
        <Button variant="primary" icon="shuffle" onPress={loadRandom}>{t('support.loadAnother')}</Button>
      </View>
    </SafeAreaView>
  );
}

export function HadithSearchScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState<'all' | 'bukhari' | 'muslim'>('all');
  const [results, setResults] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(false);

  const runSearch = async (text = query) => {
    setLoading(true);
    try {
      const hits = await HadithService.searchHadiths(text, collection === 'all' ? undefined : collection);
      setResults(hits);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('support.searchHadithTitle')} navigation={navigation} />
      <SearchInput placeholder={t('support.searchHadithPlaceholder')} value={query} onChangeText={setQuery} onClear={() => setQuery('')} containerStyle={styles.search} />
      <View style={styles.filterRow}>
        {(['all', 'bukhari', 'muslim'] as const).map((item) => (
          <TouchableOpacity key={item} onPress={() => setCollection(item)} style={[styles.chip, { backgroundColor: collection === item ? colors.primary : colors.backgroundSecondary }]}>
            <Typography variant="bodySmall" style={{ color: collection === item ? '#FFFFFF' : colors.text }}>{item}</Typography>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.search}>
        <Button variant="primary" icon="search" onPress={() => runSearch()}>{t('common.search')}</Button>
      </View>
      {loading ? <LoadingSpinner /> : (
        <FlatList
          data={results}
          keyExtractor={(item) => `${item.collection}-${item.id}`}
          renderItem={({ item }) => <HadithCard hadith={item} navigation={navigation} />}
          contentContainerStyle={styles.content}
          ListEmptyComponent={<View style={styles.empty}><Typography color="muted">{query ? t('support.noSearchResults') : t('support.searchCollectionsPrompt')}</Typography></View>}
        />
      )}
    </SafeAreaView>
  );
}

export function TasbeehHistoryScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const sessions = useTasbeehStore((state) => state.sessions);
  const stats = useTasbeehStore((state) => state.stats);

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('support.tasbeehHistoryTitle')} subtitle={t('support.completedSessions', { count: stats.totalSessions })} navigation={navigation} />
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card variant="default" padding="md" style={styles.card}>
            <Typography variant="arabicSmall" color="accent">{item.arabic}</Typography>
            <Typography variant="label">{item.transliteration}</Typography>
            <Typography variant="bodySmall" color="muted">{item.count} / {item.targetCount} • {new Date(item.completedAt).toLocaleString()}</Typography>
          </Card>
        )}
        contentContainerStyle={styles.content}
        ListEmptyComponent={<View style={styles.empty}><Typography color="muted">{t('support.noTasbeehSessions')}</Typography></View>}
      />
    </SafeAreaView>
  );
}

export function PrayerCalendarScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const language = useUserStore((state) => state.settings.language);
  const location = useUserStore((state) => state.settings.location ?? state.preferences.location);
  const prayerCalculationMethod = useUserStore((state) => state.settings.prayerCalculationMethod);
  const prayerHistory = usePrayerStore((state) => state.prayerHistory);
  const prayerTracking = usePrayerStore((state) => state.prayerTracking);
  const trackingDate = usePrayerStore((state) => state.trackingDate);
  const streak = usePrayerStore((state) => state.streak);
  const [monthDate, setMonthDate] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [days, setDays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedDayDetail, setSelectedDayDetail] = useState<any | null>(null);
  const [selectedDayLoading, setSelectedDayLoading] = useState(false);

  const normalizePrayerDate = (value: string) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }

    const match = value.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
    if (!match) {
      return value;
    }

    const [, day, month, year] = match;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const formatPrayerDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString(language, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const todayKey = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, '0')}-${`${now.getDate()}`.padStart(2, '0')}`;
  }, []);

  const monthDateKeys = useMemo(() => {
    const totalDays = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
    return Array.from({ length: totalDays }, (_, index) => {
      const day = `${index + 1}`.padStart(2, '0');
      const month = `${monthDate.getMonth() + 1}`.padStart(2, '0');
      return `${monthDate.getFullYear()}-${month}-${day}`;
    });
  }, [monthDate]);

  const weekdayHeaders = useMemo(() => {
    const monday = new Date(2024, 0, 1);
    return Array.from({ length: 7 }, (_, index) =>
      new Intl.DateTimeFormat(language, { weekday: 'short' }).format(
        new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index)
      )
    );
  }, [language]);

  const getTrackingForDate = (date: string) =>
    date === trackingDate
      ? prayerTracking
      : prayerHistory[date] ?? {
          fajr: false,
          dhuhr: false,
          asr: false,
          maghrib: false,
          isha: false,
        };

  const monthLabel = useMemo(
    () =>
      monthDate.toLocaleDateString(language, {
        month: 'long',
        year: 'numeric',
      }),
    [language, monthDate]
  );

  const calendarEntries = useMemo(() => {
    const mappedDays = new Map(days.map((day) => [day.dateKey, day]));

    return monthDateKeys.map((dateKey) => {
      const existingDay = mappedDays.get(dateKey);
      if (existingDay) {
        return existingDay;
      }

      return {
        dateKey,
        date: dateKey,
      };
    });
  }, [days, monthDateKeys]);

  const loadCalendar = async () => {
    if (!location) {
      setDays([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const calendar = await PrayerService.getMonthlyCalendar(
        location.latitude,
        location.longitude,
        monthDate.getFullYear(),
        monthDate.getMonth() + 1,
        location.calculationMethod ?? prayerCalculationMethod
      );
      const normalizedCalendar = calendar.map((day) => ({
        ...day,
        dateKey: normalizePrayerDate(day.date),
      }));
      setDays(normalizedCalendar);
    } catch (error) {
      console.error('[ImaanRising] Failed to load monthly prayer calendar:', error);
      setDays([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCalendar();
  }, [location?.latitude, location?.longitude, monthDate.getFullYear(), monthDate.getMonth(), prayerCalculationMethod]);

  useEffect(() => {
    setSelectedDate((current) => {
      if (current && monthDateKeys.includes(current)) {
        return current;
      }

      const currentMonthToday = monthDateKeys.includes(todayKey);
      return currentMonthToday ? todayKey : monthDateKeys[0] ?? null;
    });
  }, [monthDateKeys, todayKey]);

  const selectedDay = useMemo(
    () => calendarEntries.find((day) => day.dateKey === selectedDate) ?? calendarEntries[0] ?? null,
    [calendarEntries, selectedDate]
  );

  const calendarCells = useMemo(() => {
    const offset = (new Date(monthDate.getFullYear(), monthDate.getMonth(), 1).getDay() + 6) % 7;
    return [
      ...Array.from({ length: offset }, () => null),
      ...calendarEntries,
    ];
  }, [calendarEntries, monthDate]);

  const navigateMonth = (delta: number) => {
    setMonthDate((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  useEffect(() => {
    const loadSelectedDayDetail = async () => {
      if (!location || !selectedDate) {
        setSelectedDayDetail(null);
        return;
      }

      const fromMonthPayload = calendarEntries.find((day) => day.dateKey === selectedDate);
      if (fromMonthPayload?.fajr) {
        setSelectedDayDetail(fromMonthPayload);
        return;
      }

      setSelectedDayLoading(true);
      try {
        const [year, month, day] = selectedDate.split('-').map(Number);
        const detail = await PrayerService.getPrayerTimesByCoordinates(
          location.latitude,
          location.longitude,
          location.calculationMethod ?? prayerCalculationMethod,
          new Date(year, month - 1, day)
        );

        setSelectedDayDetail({
          ...detail,
          dateKey: selectedDate,
        });
      } catch (error) {
        console.error('[ImaanRising] Failed to load selected day prayer detail:', error);
        setSelectedDayDetail(fromMonthPayload ?? { dateKey: selectedDate, date: selectedDate });
      } finally {
        setSelectedDayLoading(false);
      }
    };

    void loadSelectedDayDetail();
  }, [calendarEntries, location, prayerCalculationMethod, selectedDate]);

  const renderPrayerLine = (label: string, time?: string) => (
    <View style={styles.prayerCalendarTimeRow}>
      <Typography variant="bodySmall" color="muted">
        {label}
      </Typography>
      <Typography variant="label">{time ?? '--:--'}</Typography>
    </View>
  );

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('prayer.calendar.title')}
        subtitle={location ? `${location.city}, ${location.country}` : t('settings.locationHelp')}
        navigation={navigation}
      />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {!location ? (
            <View style={styles.empty}>
              <Typography color="muted" center>
                {t('settings.locationHelp')}
              </Typography>
            </View>
          ) : (
            <>
              <Card variant="default" padding="md" style={styles.card}>
                <View style={styles.prayerCalendarSummaryRow}>
                  <View style={styles.prayerCalendarSummaryBlock}>
                    <Typography variant="caption" color="muted">
                      {t('prayer.tracker.streak')}
                    </Typography>
                    <Typography variant="h3">{t('prayer.tracker.streakDays', { count: streak })}</Typography>
                  </View>
                  <View style={styles.prayerCalendarLegend}>
                    <View style={styles.prayerCalendarLegendRow}>
                      <View style={[styles.prayerCalendarLegendDot, { backgroundColor: colors.success }]} />
                      <Typography variant="caption" color="muted">
                        {t('prayer.fullDay')}
                      </Typography>
                    </View>
                    <View style={styles.prayerCalendarLegendRow}>
                      <View style={[styles.prayerCalendarLegendDot, { backgroundColor: colors.gold }]} />
                      <Typography variant="caption" color="muted">
                        {t('prayer.partialDay')}
                      </Typography>
                    </View>
                  </View>
                </View>
              </Card>

              <Card variant="default" padding="md" style={styles.card}>
                <View style={styles.prayerCalendarNav}>
                  <TouchableOpacity onPress={() => navigateMonth(-1)} style={styles.backButton}>
                    <Icon name="chevron-left" size="md" color={colors.text} />
                  </TouchableOpacity>
                  <View style={styles.headerText}>
                    <Typography variant="h4" center>{monthLabel}</Typography>
                    <Typography variant="caption" color="muted" center>
                      {t('prayer.calendar.monthly')}
                    </Typography>
                  </View>
                  <TouchableOpacity onPress={() => navigateMonth(1)} style={styles.backButton}>
                    <Icon name="chevron-right" size="md" color={colors.text} />
                  </TouchableOpacity>
                </View>
              </Card>

              <Card variant="default" padding="md" style={styles.card}>
                <View style={styles.prayerCalendarGrid}>
                  {weekdayHeaders.map((label) => (
                    <View key={label} style={styles.prayerCalendarWeekday}>
                      <Typography variant="caption" color="muted" center>
                        {label}
                      </Typography>
                    </View>
                  ))}
                  {calendarCells.map((day, index) => {
                    if (!day) {
                      return <View key={`empty-${index}`} style={[styles.prayerCalendarCell, styles.prayerCalendarCellEmpty]} />;
                    }

                    const dayNumber = Number(day.dateKey.split('-')[2]);
                    const isSelected = selectedDay?.dateKey === day.dateKey;
                    const isToday = day.dateKey === todayKey;
                    const tracking = getTrackingForDate(day.dateKey);
                    const completedCount = Object.values(tracking).filter(Boolean).length;
                    const progressColor =
                      completedCount === 5
                        ? colors.success
                        : completedCount > 0
                          ? colors.gold
                          : colors.border;

                    return (
                      <TouchableOpacity
                        key={day.dateKey}
                        onPress={() => setSelectedDate(day.dateKey)}
                        style={[
                          styles.prayerCalendarCell,
                          {
                            backgroundColor: isSelected ? colors.primary : colors.backgroundSecondary,
                            borderColor: isSelected
                              ? colors.primary
                              : isToday
                                ? colors.gold
                                : colors.border,
                            borderWidth: isToday || isSelected ? 2 : 1,
                          },
                        ]}
                        activeOpacity={0.8}
                      >
                        <Typography
                          variant="label"
                          style={{ color: isSelected ? '#FFFFFF' : colors.text }}
                        >
                          {dayNumber}
                        </Typography>
                        <View style={styles.prayerCalendarMiniDots}>
                          {Object.values(tracking).map((completed, dotIndex) => (
                            <View
                              key={`${day.dateKey}-${dotIndex}`}
                              style={[
                                styles.prayerCalendarMiniDot,
                                {
                                  backgroundColor: completed
                                    ? isSelected
                                      ? 'rgba(255,255,255,0.96)'
                                      : progressColor
                                    : isSelected
                                      ? 'rgba(255,255,255,0.34)'
                                      : colors.border,
                                },
                              ]}
                            />
                          ))}
                        </View>
                        <Typography
                          variant="caption"
                          style={{ color: isSelected ? 'rgba(255,255,255,0.86)' : colors.textMuted }}
                        >
                          {completedCount}/5
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </Card>

              {selectedDay ? (
                <Card variant="default" padding="md" style={styles.card}>
                  <Typography variant="h4" style={{ marginBottom: 4 }}>
                    {formatPrayerDate(selectedDay.dateKey)}
                  </Typography>
                  {selectedDayDetail?.hijriDate ? (
                    <Typography variant="caption" color="muted" style={{ marginBottom: 12 }}>
                      {selectedDayDetail.hijriDate.day} {t(`calendar.months.${selectedDayDetail.hijriDate.month?.number}`)} {selectedDayDetail.hijriDate.year}
                    </Typography>
                  ) : null}
                  <Typography variant="bodySmall" color="secondary" style={{ marginBottom: 12 }}>
                    {t('prayer.completedCount', {
                      count: Object.values(getTrackingForDate(selectedDay.dateKey)).filter(Boolean).length,
                      total: 5,
                    })}
                  </Typography>
                  {selectedDayLoading ? (
                    <Typography variant="bodySmall" color="muted">
                      {t('common.loading')}
                    </Typography>
                  ) : (
                    <>
                      {renderPrayerLine(t('prayer.fajr'), selectedDayDetail?.fajr)}
                      {renderPrayerLine(t('prayer.sunrise'), selectedDayDetail?.sunrise)}
                      {renderPrayerLine(t('prayer.dhuhr'), selectedDayDetail?.dhuhr)}
                      {renderPrayerLine(t('prayer.asr'), selectedDayDetail?.asr)}
                      {renderPrayerLine(t('prayer.maghrib'), selectedDayDetail?.maghrib)}
                      {renderPrayerLine(t('prayer.isha'), selectedDayDetail?.isha)}
                    </>
                  )}
                </Card>
              ) : (
                <View style={styles.empty}>
                  <Typography color="muted" center>
                    {t('prayer.noProgressForDay')}
                  </Typography>
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

export function SettingsScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const {
    settings,
    setLanguage,
    setTheme,
    resetSettings,
    preferences,
    setPrayerMethod,
    setLocation,
    setPrayerNotificationsEnabled,
    setNotificationMinutesBefore,
    setAdhanSoundEnabled,
  } = useUserStore();
  const { refresh, loading: locationLoading } = useLocation();
  const [cityQuery, setCityQuery] = useState('');
  const [sendingTestNotification, setSendingTestNotification] = useState(false);
  const copy = SETTINGS_COPY[settings.language];
  const activeLocation = settings.location ?? preferences.location;

  const formatTemplate = (template: string, value: string) => template.replace('{{value}}', value);
  const localizeCountry = (country: string) => COUNTRY_COPY[country]?.[settings.language] ?? country;
  const localizeCity = (city: string) => city;
  const localizeMethod = (methodId: CalculationMethod) => CALCULATION_METHOD_COPY[methodId] ?? CALCULATION_METHOD_COPY[3];
  const localizeLanguage = (language: SupportedLanguage) => LANGUAGE_COPY[settings.language]?.[language] ?? language.toUpperCase();

  const localizedTheme = settings.theme === 'system'
    ? copy.themeSystem
    : settings.theme === 'light'
      ? copy.themeLight
      : copy.themeDark;

  const profileLanguage = formatTemplate(copy.profileLanguage, localizeLanguage(settings.language));
  const profileTheme = formatTemplate(copy.profileTheme, localizedTheme);
  const profileLocationValue = activeLocation
    ? `${localizeCity(activeLocation.city)}, ${localizeCountry(activeLocation.country)}`
    : copy.notSet;
  const profileLocation = formatTemplate(copy.profileLocation, profileLocationValue);

  const filteredCities = useMemo(() => {
    const query = cityQuery.trim().toLowerCase();
    if (!query) {
      return PRESET_CITIES.slice(0, 8);
    }

    return PRESET_CITIES.filter((city) =>
      city.name.toLowerCase().includes(query) ||
      city.country.toLowerCase().includes(query) ||
      localizeCountry(city.country).toLowerCase().includes(query)
    ).slice(0, 12);
  }, [cityQuery, settings.language]);

  const applyPresetCity = (city: (typeof PRESET_CITIES)[number]) => {
    setLocation({
      latitude: city.latitude,
      longitude: city.longitude,
      city: city.city,
      country: city.country,
      countryCode: city.countryCode,
      timezone: city.timezone,
      calculationMethod: city.calculationMethod,
    });
  };

  const handleUseCurrentLocation = async () => {
    const detected = await refresh();
    if (!detected) {
      return;
    }

    const nearest = findNearestPresetCity(
      detected.latitude,
      detected.longitude,
      detected.countryCode
    );

    if (nearest && nearest.distanceKm <= 80) {
      applyPresetCity(nearest.city);
      return;
    }

    const countryCode = detected.countryCode || 'MK';
    setLocation({
      latitude: detected.latitude,
      longitude: detected.longitude,
      city: detected.city || '',
      country: detected.country || '',
      countryCode,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Skopje',
      calculationMethod: PrayerService.getMethodForCountry(countryCode || detected.country || ''),
    });
  };

  const handleSendTestNotification = async () => {
    setSendingTestNotification(true);

    try {
      await sendTestPrayerNotification(settings);
    } catch (error) {
      console.error('[ImaanRising] Failed to send test prayer notification:', error);
    } finally {
      setSendingTestNotification(false);
    }
  };

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card variant="default" padding="lg" style={styles.card}>
          <Typography variant="h4" style={styles.section}>{copy.profile}</Typography>
          <Typography variant="bodySmall" color="muted">
            {profileLanguage}
          </Typography>
          <Typography variant="bodySmall" color="muted">
            {profileTheme}
          </Typography>
          <Typography variant="bodySmall" color="muted">
            {profileLocation}
          </Typography>
        </Card>

        <Card variant="default" padding="lg" style={styles.card}>
          <Typography variant="h4" style={styles.section}>{copy.location}</Typography>
          <Typography variant="bodySmall" color="muted" style={{ marginBottom: 12 }}>
            {copy.locationHelp}
          </Typography>
          <Button
            variant="outline"
            icon="map-pin"
            onPress={() => { void handleUseCurrentLocation(); }}
            loading={locationLoading}
            style={{ marginBottom: 12 }}
          >
            {copy.useCurrentLocation}
          </Button>
          <SearchInput
            placeholder={copy.searchCity}
            value={cityQuery}
            onChangeText={setCityQuery}
            onClear={() => setCityQuery('')}
            containerStyle={styles.locationSearch}
          />
          {filteredCities.map((city) => (
            <CityOption
              key={`${city.name}-${city.countryCode}`}
              city={{
                ...city,
                name: localizeCity(city.name),
                city: localizeCity(city.city),
                country: localizeCountry(city.country),
              }}
              isSelected={activeLocation?.city === city.city && activeLocation?.countryCode === city.countryCode}
              onSelect={() => applyPresetCity(city)}
            />
          ))}
        </Card>

        <Card variant="default" padding="lg" style={styles.card}>
          <Typography variant="h4" style={styles.section}>{copy.language}</Typography>
          <View style={styles.filterRow}>
            {[
              ['en', 'English'],
              ['sq', 'Shqip'],
              ['mk', 'Македонски'],
              ['tr', 'Türkçe'],
              ['de', 'Deutsch'],
              ['bs', 'Bosanski'],
            ].map(([code, label]) => (
              <TouchableOpacity
                key={code}
                onPress={() => setLanguage(code as any)}
                style={[styles.chip, { backgroundColor: settings.language === code ? colors.primary : colors.backgroundSecondary }]}
              >
                <Typography variant="bodySmall" style={{ color: settings.language === code ? '#FFFFFF' : colors.text }}>
                  {label}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card variant="default" padding="lg" style={styles.card}>
          <Typography variant="h4" style={styles.section}>{copy.appearance}</Typography>
          <View style={styles.filterRow}>
            {(['system', 'light', 'dark'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                onPress={() => setTheme(mode)}
                style={[styles.chip, { backgroundColor: settings.theme === mode ? colors.primary : colors.backgroundSecondary }]}
              >
                <Typography variant="bodySmall" style={{ color: settings.theme === mode ? '#FFFFFF' : colors.text }}>
                  {mode === 'system' ? copy.themeSystem : mode === 'light' ? copy.themeLight : copy.themeDark}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card variant="default" padding="lg" style={styles.card}>
          <Typography variant="h4" style={styles.section}>{copy.calculationMethod}</Typography>
          <Typography variant="bodySmall" color="muted" style={{ marginBottom: 12 }}>
            {copy.calculationMethodHelp}
          </Typography>
          <View style={styles.filterRow}>
            {CALCULATION_METHODS.map((method) => (
              (() => {
                const localizedMethod = localizeMethod(method.id);
                return (
              <TouchableOpacity
                key={method.id}
                onPress={() => setPrayerMethod(method.id)}
                style={[styles.methodChip, { backgroundColor: settings.prayerCalculationMethod === method.id ? colors.primary : colors.backgroundSecondary }]}
              >
                <Typography variant="bodySmall" style={[styles.methodName, { color: settings.prayerCalculationMethod === method.id ? '#FFFFFF' : colors.text }]}>
                  {localizedMethod.name[settings.language]}
                </Typography>
                <Typography variant="caption" style={{ color: settings.prayerCalculationMethod === method.id ? 'rgba(255,255,255,0.88)' : colors.textSecondary }}>
                  {localizedMethod.description[settings.language]}
                </Typography>
              </TouchableOpacity>
                );
              })()
            ))}
          </View>
        </Card>

        <Card variant="default" padding="lg" style={styles.card}>
          <Typography variant="h4" style={styles.section}>{copy.notifications}</Typography>
          <Typography variant="bodySmall" color="muted" style={{ marginBottom: 12 }}>
            {copy.notificationsHelp}
          </Typography>
          <View style={styles.filterRow}>
            <TouchableOpacity
              onPress={() => setPrayerNotificationsEnabled(true)}
              style={[styles.chip, { backgroundColor: settings.prayerNotificationsEnabled ? colors.primary : colors.backgroundSecondary }]}
            >
              <Typography variant="bodySmall" style={{ color: settings.prayerNotificationsEnabled ? '#FFFFFF' : colors.text }}>
                {copy.notificationsOn}
              </Typography>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPrayerNotificationsEnabled(false)}
              style={[styles.chip, { backgroundColor: !settings.prayerNotificationsEnabled ? colors.primary : colors.backgroundSecondary }]}
            >
              <Typography variant="bodySmall" style={{ color: !settings.prayerNotificationsEnabled ? '#FFFFFF' : colors.text }}>
                {copy.notificationsOff}
              </Typography>
            </TouchableOpacity>
          </View>
          <Typography variant="label" style={styles.section}>
            {t('prayer.settings.notificationTime', { minutes: settings.notificationMinutesBefore })}
          </Typography>
          <View style={styles.filterRow}>
            {[0, 5, 10, 15, 30].map((minutes) => (
              <TouchableOpacity
                key={minutes}
                onPress={() => setNotificationMinutesBefore(minutes)}
                style={[styles.chip, { backgroundColor: settings.notificationMinutesBefore === minutes ? colors.primary : colors.backgroundSecondary }]}
              >
                <Typography variant="bodySmall" style={{ color: settings.notificationMinutesBefore === minutes ? '#FFFFFF' : colors.text }}>
                  {minutes === 0 ? t('common.now') : `${minutes} min`}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
          <Typography variant="label" style={styles.section}>
            {copy.adhanSound}
          </Typography>
          <View style={styles.filterRow}>
            <TouchableOpacity
              onPress={() => setAdhanSoundEnabled(true)}
              style={[styles.chip, { backgroundColor: (settings.adhanSoundEnabled ?? true) ? colors.primary : colors.backgroundSecondary }]}
            >
              <Typography variant="bodySmall" style={{ color: (settings.adhanSoundEnabled ?? true) ? '#FFFFFF' : colors.text }}>
                {copy.adhanSoundOn}
              </Typography>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setAdhanSoundEnabled(false)}
              style={[styles.chip, { backgroundColor: !(settings.adhanSoundEnabled ?? true) ? colors.primary : colors.backgroundSecondary }]}
            >
              <Typography variant="bodySmall" style={{ color: !(settings.adhanSoundEnabled ?? true) ? '#FFFFFF' : colors.text }}>
                {copy.adhanSoundOff}
              </Typography>
            </TouchableOpacity>
          </View>
          <Button
            variant="outline"
            icon="bell"
            onPress={() => {
              void handleSendTestNotification();
            }}
            loading={sendingTestNotification}
            style={{ marginTop: 12 }}
          >
            {copy.testNotification}
          </Button>
        </Card>

        <Card variant="default" padding="lg" style={styles.card}>
          <Typography variant="h4" style={styles.section}>{copy.moreSection}</Typography>
          <View style={styles.actionRow}>
            <Button variant="outline" icon="star" style={styles.actionButton} onPress={() => navigation.navigate('Tasbeeh')}>{t('tasbeeh.title')}</Button>
            <Button variant="outline" icon="calendar" style={styles.actionButton} onPress={() => navigation.navigate('IslamicCalendar')}>{t('calendar.title')}</Button>
          </View>
          <View style={[styles.actionRow, { marginTop: 12 }]}>
            <Button variant="outline" icon="heart" style={styles.actionButton} onPress={() => navigation.navigate('Duas')}>{t('duas.title')}</Button>
            <Button variant="outline" icon="grid" style={styles.actionButton} onPress={() => navigation.navigate('AsmaUlHusna')}>{t('names.title')}</Button>
          </View>
        </Card>

        <ContentNotice style={styles.card} />

        <Button variant="ghost" icon="refresh" onPress={resetSettings}>{copy.resetButton}</Button>
      </ScrollView>
    </SafeAreaView>
  );
}
