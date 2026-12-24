/**
 * =============================================================================
 * IMAAN RISING - Islamic Calendar Screen
 * =============================================================================
 * 
 * Displays Islamic (Hijri) calendar with:
 * - Today's Hijri date
 * - Upcoming Islamic events
 * - Monthly calendar view
 * - Blessed days information
 * 
 * =============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useUserStore } from '../../stores/user.store';
import {
  Typography,
  Card,
  Icon,
  Badge,
  LoadingSpinner,
} from '../../components/ui';
import {
  gregorianToHijri,
  getUpcomingEvents,
  getTodayEvents,
  getBlessedDays,
  getHijriMonths,
  type HijriDateInfo,
  type IslamicEvent,
  getLocalizedIslamicEvents,
} from '../../services/calendar.service';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface IslamicCalendarScreenProps {
  navigation: any;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function IslamicCalendarScreen({ navigation }: IslamicCalendarScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings } = useUserStore();
  const language = settings.language;
  
  const [hijriDate, setHijriDate] = useState<HijriDateInfo | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<(IslamicEvent & { daysUntil: number })[]>([]);
  const [todayEvents, setTodayEvents] = useState<IslamicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date();
  const blessedDays = getBlessedDays(language);
  const hijriMonths = getHijriMonths(language);
  const localizedEvents = getLocalizedIslamicEvents(language);

  const getCalendarLabel = (
    key: 'holiday' | 'observance' | 'historical' | 'event' | 'today' | 'tomorrow' | 'inDays' | 'upcomingEvents' | 'hijriMonths' | 'blessedDays' | 'noUpcomingEvents' | 'loading',
    params?: Record<string, unknown>
  ) => {
    const translated = key === 'tomorrow'
      ? t('common.tomorrow')
      : key === 'loading'
        ? t('common.loading')
        : key === 'noUpcomingEvents'
          ? t('common.noResults')
          : key === 'upcomingEvents'
            ? t('calendar.importantDates')
            : t(`calendar.${key}`, params);

    if (!translated || typeof translated !== 'string' || translated === `calendar.${key}` || translated === 'common.tomorrow') {
      const fallbackMap = {
        holiday: { en: 'Holiday', sq: 'Festë', mk: 'Празник', tr: 'Bayram', de: 'Feiertag', bs: 'Praznik' },
        observance: { en: 'Observance', sq: 'Shënim', mk: 'Одбележување', tr: 'Anma', de: 'Gedenktag', bs: 'Obilježavanje' },
        historical: { en: 'Historical', sq: 'Historike', mk: 'Историски', tr: 'Tarihi', de: 'Historisch', bs: 'Historijski' },
        event: { en: 'Event', sq: 'Ngjarje', mk: 'Настан', tr: 'Etkinlik', de: 'Ereignis', bs: 'Događaj' },
        today: { en: 'Today', sq: 'Sot', mk: 'Денес', tr: 'Bugün', de: 'Heute', bs: 'Danas' },
        tomorrow: { en: 'Tomorrow', sq: 'Nesër', mk: 'Утре', tr: 'Yarın', de: 'Morgen', bs: 'Sutra' },
        upcomingEvents: { en: 'Important Dates', sq: 'Datat e Rëndësishme', mk: 'Важни Датуми', tr: 'Önemli Günler', de: 'Wichtige Daten', bs: 'Važni Datumi' },
        hijriMonths: { en: 'Hijri Months', sq: 'Muajt Hixhri', mk: 'Хиџриски Месеци', tr: 'Hicri Aylar', de: 'Hijri-Monate', bs: 'Hidžretski Mjeseci' },
        blessedDays: { en: 'Blessed Days', sq: 'Ditët e Bekuara', mk: 'Благословени Денови', tr: 'Mübarek Günler', de: 'Gesegnete Tage', bs: 'Blagoslovljeni Dani' },
        noUpcomingEvents: { en: 'No results', sq: 'Nuk ka rezultate', mk: 'Нема резултати', tr: 'Sonuç yok', de: 'Keine Ergebnisse', bs: 'Nema rezultata' },
        loading: { en: 'Loading...', sq: 'Duke u ngarkuar...', mk: 'Се вчитува...', tr: 'Yükleniyor...', de: 'Wird geladen...', bs: 'Učitavanje...' },
        inDays: {
          en: `In ${params?.days ?? params?.count ?? ''} days`,
          sq: `Pas ${params?.days ?? params?.count ?? ''} ditësh`,
          mk: `За ${params?.days ?? params?.count ?? ''} дена`,
          tr: `${params?.days ?? params?.count ?? ''} gün sonra`,
          de: `In ${params?.days ?? params?.count ?? ''} Tagen`,
          bs: `Za ${params?.days ?? params?.count ?? ''} dana`,
        },
      } as const;

      return fallbackMap[key][language];
    }

    return translated;
  };

  useEffect(() => {
    loadCalendarData();
  }, [language]);

  const loadCalendarData = async () => {
    try {
      setLoading(true);
      
      // Get today's Hijri date
      const currentDate = new Date();
      const hijri = await gregorianToHijri(currentDate);
      const localizedMonth = hijriMonths.find((month) => month.number === hijri.month);
      setHijriDate({
        ...hijri,
        monthName: localizedMonth?.name ?? hijri.monthName,
      });
      
      // Get today's events
      const events = getTodayEvents(hijri.day, hijri.month).map((event) =>
        localizedEvents.find((localized) => localized.date === event.date && localized.arabicName === event.arabicName) ?? event
      );
      setTodayEvents(events);
      
      // Get upcoming events
      const upcoming = await getUpcomingEvents(hijri.day, hijri.month, hijri.year, 5, currentDate);
      const localizedUpcoming = upcoming.map((event) => {
        const localized = localizedEvents.find(
          (item) => item.date === event.date && item.arabicName === event.arabicName
        );
        return localized ? { ...event, ...localized } : event;
      });
      setUpcomingEvents(localizedUpcoming);
    } catch (error) {
      console.error('[ImaanRising] Failed to load calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCalendarData();
    setRefreshing(false);
  };

  const getEventTypeBadge = (type: IslamicEvent['type']) => {
    switch (type) {
      case 'holiday':
        return { variant: 'gold' as const, label: getCalendarLabel('holiday') };
      case 'observance':
        return { variant: 'primary' as const, label: getCalendarLabel('observance') };
      case 'historical':
        return { variant: 'outline' as const, label: getCalendarLabel('historical') };
      default:
        return { variant: 'outline' as const, label: getCalendarLabel('event') };
    }
  };

  if (loading) {
    return (
      <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Typography variant="body" color="muted" style={styles.loadingText}>
            {getCalendarLabel('loading')}
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>
        
        <Typography variant="h3">{t('calendar.title')}</Typography>
        
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Today's Date Card */}
        {hijriDate && (
          <Card variant="elevated" padding="lg" style={styles.todayCard}>
            <View style={styles.todayHeader}>
              <Typography variant="caption" color="muted">
                {today.toLocaleDateString(language, { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Typography>
              <Badge variant="primary">{getCalendarLabel('today')}</Badge>
            </View>
            
            <View style={styles.hijriDate}>
              <Typography variant="h1" color="primary" style={styles.hijriDay}>
                {hijriDate.day}
              </Typography>
              <View style={styles.hijriMonthYear}>
                <Typography variant="h3">{hijriDate.monthName}</Typography>
                <Typography variant="arabicMedium" style={{ color: colors.gold }}>
                  {hijriDate.monthNameAr}
                </Typography>
                <Typography variant="bodyLarge" color="muted">
                  {hijriDate.year} AH
                </Typography>
              </View>
            </View>
            
            {/* Today's Events */}
            {todayEvents.length > 0 && (
              <View style={styles.todayEvents}>
                {todayEvents.map((event, index) => (
                  <Card key={index} variant="highlight" padding="sm" style={styles.todayEventCard}>
                    <View style={styles.todayEventContent}>
                      <Icon name="star" size="md" color={colors.gold} />
                      <View style={styles.todayEventInfo}>
                        <Typography variant="label">{event.name}</Typography>
                        <Typography variant="caption" color="muted">
                          {event.arabicName}
                        </Typography>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </Card>
        )}

        {/* Upcoming Events */}
        <View style={styles.section}>
          <Typography variant="label" color="muted" style={styles.sectionTitle}>
            {getCalendarLabel('upcomingEvents')}
          </Typography>
          
          {upcomingEvents.length > 0 ? (
            <View style={styles.eventsList}>
              {upcomingEvents.map((event, index) => {
                const badge = getEventTypeBadge(event.type);
                return (
                  <Card key={index} variant="default" padding="md" style={styles.eventCard}>
                    <View style={styles.eventHeader}>
                      <View style={styles.eventDateBadge}>
                        <Typography variant="caption" color="primary">
                          {event.daysUntil === 0 ? getCalendarLabel('today') : 
                           event.daysUntil === 1 ? getCalendarLabel('tomorrow') : 
                           getCalendarLabel('inDays', { days: event.daysUntil })}
                        </Typography>
                      </View>
                      <Badge variant={badge.variant} size="sm">
                        {badge.label}
                      </Badge>
                    </View>
                    
                    <Typography variant="h4" style={styles.eventName}>
                      {event.name}
                    </Typography>
                    
                    <Typography variant="arabicSmall" color="gold" style={styles.eventArabic}>
                      {event.arabicName}
                    </Typography>
                    
                    <Typography variant="bodySmall" color="muted">
                      {event.description}
                    </Typography>
                    
                    <Typography variant="caption" color="primary" style={styles.eventDate}>
                      {event.date}
                    </Typography>
                  </Card>
                );
              })}
            </View>
          ) : (
            <Card variant="muted" padding="lg" style={styles.emptyCard}>
              <Typography variant="body" color="muted" center>
                {getCalendarLabel('noUpcomingEvents')}
              </Typography>
            </Card>
          )}
        </View>

        {/* Hijri Months Reference */}
        <View style={styles.section}>
          <Typography variant="label" color="muted" style={styles.sectionTitle}>
            {getCalendarLabel('hijriMonths')}
          </Typography>
          
          <View style={styles.monthsGrid}>
            {hijriMonths.map((month) => (
              <View
                key={month.number}
                style={[
                  styles.monthCard,
                  {
                    backgroundColor: hijriDate?.month === month.number 
                      ? colors.primary 
                      : colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{
                    color: hijriDate?.month === month.number ? '#FFFFFF' : colors.textMuted,
                  }}
                >
                  {month.number}
                </Typography>
                <Typography
                  variant="label"
                  style={{
                    color: hijriDate?.month === month.number ? '#FFFFFF' : colors.text,
                    fontSize: 11,
                  }}
                  numberOfLines={1}
                >
                  {month.name}
                </Typography>
                <Typography
                  variant="arabicSmall"
                  style={{
                    color: hijriDate?.month === month.number ? 'rgba(255,255,255,0.8)' : colors.gold,
                    fontSize: 12,
                  }}
                >
                  {month.arabicName}
                </Typography>
              </View>
            ))}
          </View>
        </View>

        {/* Blessed Days */}
        <View style={styles.section}>
          <Typography variant="label" color="muted" style={styles.sectionTitle}>
            {getCalendarLabel('blessedDays')}
          </Typography>
          
          <View style={styles.blessedList}>
            {blessedDays.map((item, index) => (
              <Card key={index} variant="muted" padding="md" style={styles.blessedCard}>
                <View style={styles.blessedContent}>
                  <Icon name="star" size="sm" color={colors.gold} />
                  <View style={styles.blessedInfo}>
                    <Typography variant="label">{item.day}</Typography>
                    <Typography variant="caption" color="muted">
                      {item.description}
                    </Typography>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  todayCard: {
    marginHorizontal: 20,
    marginTop: 8,
    borderRadius: 20,
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  hijriDate: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hijriDay: {
    fontSize: 72,
    lineHeight: 82,
    fontWeight: '700',
    marginRight: 20,
    minWidth: 86,
    textAlign: 'center',
  },
  hijriMonthYear: {
    flex: 1,
  },
  todayEvents: {
    marginTop: 20,
    gap: 8,
  },
  todayEventCard: {
    borderRadius: 12,
  },
  todayEventContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  todayEventInfo: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  eventsList: {
    gap: 12,
  },
  eventCard: {
    borderRadius: 16,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventDateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(0,122,255,0.1)',
  },
  eventName: {
    marginBottom: 4,
  },
  eventArabic: {
    marginBottom: 8,
  },
  eventDate: {
    marginTop: 8,
  },
  emptyCard: {
    borderRadius: 16,
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  monthCard: {
    width: '23%',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  blessedList: {
    gap: 8,
  },
  blessedCard: {
    borderRadius: 12,
  },
  blessedContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  blessedInfo: {
    flex: 1,
  },
  bottomPadding: {
    height: 100,
  },
});
