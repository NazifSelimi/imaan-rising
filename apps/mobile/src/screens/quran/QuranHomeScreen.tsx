/**
 * =============================================================================
 * IMAAN RISING - Quran Home Screen
 * =============================================================================
 * 
 * Main Quran section landing page with:
 * - Reading progress overview (Quranly-inspired)
 * - Continue reading quick access
 * - Surah list with search
 * - Juz/Para navigation
 * - Bookmarked verses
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
  FlatList,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useQuranStore } from '../../stores/quran.store';
import { QuranService } from '../../services/quran.service';
import {
  Typography,
  Card,
  SearchInput,
  CircularProgress,
  Icon,
  Badge,
  LoadingSpinner,
} from '../../components/ui';
import { Surah } from '../../types';
import { SURAH_META } from '../../constants';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface QuranHomeScreenProps {
  navigation: any; // React Navigation prop
}

type ViewMode = 'surah' | 'juz' | 'bookmarks';

const JUZ_START_SURAHS = [
  1, 2, 2, 3, 4, 4, 5, 6, 7, 8,
  9, 11, 12, 15, 17, 18, 19, 21, 23, 25,
  27, 29, 33, 36, 39, 41, 46, 51, 58, 67,
];

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function QuranHomeScreen({ navigation }: QuranHomeScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { 
    readingProgress, 
    lastReadPosition, 
    bookmarks,
    totalVersesRead,
    calculateHasanat,
  } = useQuranStore();

  const [viewMode, setViewMode] = useState<ViewMode>('surah');
  const [searchQuery, setSearchQuery] = useState('');
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load surahs on mount
  useEffect(() => {
    loadSurahs();
  }, []);

  const loadSurahs = async () => {
    try {
      setLoading(true);
      const data = await QuranService.getAllSurahs();
      setSurahs(data);
    } catch (error) {
      console.error('[ImaanRising] Failed to load surahs:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSurahs();
    setRefreshing(false);
  };

  // Calculate overall progress percentage
  const totalVerses = 6236; // Total verses in Quran
  const overallProgress = (totalVersesRead / totalVerses) * 100;
  const hasanat = calculateHasanat();

  // Filter surahs based on search
  const filteredSurahs = surahs.filter((surah) =>
    surah.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    surah.englishNameTranslation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    surah.number.toString().includes(searchQuery)
  );

  const navigateToSurah = (surahNumber: number) => {
    navigation.navigate('QuranReader', { surahNumber });
  };

  const continueReading = () => {
    if (lastReadPosition) {
      navigation.navigate('QuranReader', {
        surahNumber: lastReadPosition.surahNumber,
        ayahNumber: lastReadPosition.ayahNumber,
      });
    }
  };

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Typography variant="h2">{t('quran.title')}</Typography>
          <TouchableOpacity 
            style={[styles.settingsButton, { backgroundColor: colors.backgroundSecondary }]}
            onPress={() => navigation.navigate('QuranSettings')}
          >
            <Icon name="settings" size="sm" color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Progress Card */}
        <Card variant="elevated" padding="lg" style={styles.progressCard}>
          <View style={styles.progressContent}>
            {/* Circular Progress */}
            <CircularProgress
              progress={overallProgress}
              size={100}
              strokeWidth={8}
              color={colors.primary}
              showLabel={false}
            >
              <View style={styles.progressCenter}>
                <Typography variant="h3" color="primary" bold>
                  {Math.round(overallProgress)}%
                </Typography>
                <Typography variant="caption" color="muted">
                  {t('quran.complete', { percentage: Math.round(overallProgress) })}
                </Typography>
              </View>
            </CircularProgress>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Typography variant="h4" color="gold">
                  {hasanat.toLocaleString()}
                </Typography>
                <Typography variant="caption" color="muted">
                  {t('quran.hasanat')}
                </Typography>
              </View>
              
              <View style={styles.statItem}>
                <Typography variant="h4">
                  {totalVersesRead.toLocaleString()}
                </Typography>
                <Typography variant="caption" color="muted">
                  {t('quran.versesRead', { count: totalVersesRead.toLocaleString() })}
                </Typography>
              </View>

              <View style={styles.statItem}>
                <Typography variant="h4">
                  {Object.keys(readingProgress).length}
                </Typography>
                <Typography variant="caption" color="muted">
                  {t('quran.surahsStarted', {
                    count: Object.keys(readingProgress).length.toLocaleString(),
                  })}
                </Typography>
              </View>
            </View>
          </View>
        </Card>

        {/* Continue Reading */}
        {lastReadPosition && (
          <TouchableOpacity onPress={continueReading} activeOpacity={0.8}>
            <Card
              variant="highlight"
              padding="md"
              style={styles.continueCard}
            >
              <View style={styles.continueContent}>
                <View style={styles.continueInfo}>
                  <Typography variant="caption" color="muted">
                    {t('quran.continueReading')}
                  </Typography>
                  <Typography variant="h4">
                    {SURAH_META[lastReadPosition.surahNumber - 1]?.name || `Surah ${lastReadPosition.surahNumber}`}
                  </Typography>
                  <Typography variant="bodySmall" color="secondary">
                    {t('quran.ayah')} {lastReadPosition.ayahNumber}
                  </Typography>
                </View>
                <Icon name="play" size="lg" color={colors.primary} />
              </View>
            </Card>
          </TouchableOpacity>
        )}

        {/* View Mode Tabs */}
        <View style={styles.tabContainer}>
          <ViewModeTab
            label={t('quran.surahs')}
            isActive={viewMode === 'surah'}
            onPress={() => setViewMode('surah')}
            colors={colors}
          />
          <ViewModeTab
            label={t('quran.juz')}
            isActive={viewMode === 'juz'}
            onPress={() => setViewMode('juz')}
            colors={colors}
          />
          <ViewModeTab
            label={t('quran.bookmarks')}
            isActive={viewMode === 'bookmarks'}
            onPress={() => setViewMode('bookmarks')}
            badge={bookmarks.length > 0 ? bookmarks.length : undefined}
            colors={colors}
          />
        </View>

        {/* Search (for Surah view) */}
        {viewMode === 'surah' && (
          <SearchInput
            placeholder={t('quran.searchSurah')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            containerStyle={styles.searchInput}
          />
        )}

        {/* Content based on view mode */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <LoadingSpinner />
          </View>
        ) : viewMode === 'surah' ? (
          <View style={styles.surahList}>
            {filteredSurahs.map((surah) => (
              <SurahListItem
                key={surah.number}
                surah={surah}
                progress={readingProgress[surah.number]}
                onPress={() => navigateToSurah(surah.number)}
                colors={colors}
              />
            ))}
          </View>
        ) : viewMode === 'juz' ? (
          <JuzList 
            onSelectJuz={(juz) => navigation.navigate('QuranReader', { surahNumber: JUZ_START_SURAHS[juz - 1] || 1 })}
            colors={colors}
          />
        ) : (
          <BookmarksList
            bookmarks={bookmarks}
            onSelectBookmark={(bookmark) => 
              navigation.navigate('QuranReader', {
                surahNumber: bookmark.surahNumber,
                ayahNumber: bookmark.ayahNumber,
              })
            }
            colors={colors}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

interface ViewModeTabProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  badge?: number;
  colors: any;
}

function ViewModeTab({ label, isActive, onPress, badge, colors }: ViewModeTabProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.tab,
        {
          backgroundColor: isActive ? colors.primary : 'transparent',
        },
      ]}
    >
      <Typography
        variant="label"
        style={{ color: isActive ? '#FFFFFF' : colors.textSecondary }}
      >
        {label}
      </Typography>
      {badge !== undefined && (
        <Badge variant="gold" size="sm" style={styles.tabBadge}>
          {badge}
        </Badge>
      )}
    </TouchableOpacity>
  );
}

interface SurahListItemProps {
  surah: Surah;
  progress?: number;
  onPress: () => void;
  colors: any;
}

function SurahListItem({ surah, progress, onPress, colors }: SurahListItemProps) {
  const meta = SURAH_META[surah.number - 1];
  
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card variant="default" padding="md" style={styles.surahCard}>
        <View style={styles.surahContent}>
          {/* Number */}
          <View style={[styles.surahNumber, { backgroundColor: colors.backgroundSecondary }]}>
            <Typography variant="label" color="primary">
              {surah.number}
            </Typography>
          </View>

          {/* Info */}
          <View style={styles.surahInfo}>
            <Typography variant="h4">{surah.englishName}</Typography>
            <Typography variant="caption" color="muted">
              {surah.englishNameTranslation} • {surah.numberOfAyahs} {surah.numberOfAyahs === 1 ? 'ayah' : 'ayahs'}
            </Typography>
          </View>

          {/* Arabic Name & Progress */}
          <View style={styles.surahRight}>
            <Typography variant="arabicSmall" style={{ color: colors.primary }}>
              {surah.name}
            </Typography>
            {progress !== undefined && progress > 0 && (
              <View style={styles.surahProgress}>
                <View 
                  style={[
                    styles.surahProgressFill,
                    { 
                      width: `${Math.min(100, progress)}%`,
                      backgroundColor: colors.gold,
                    },
                  ]} 
                />
              </View>
            )}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

interface JuzListProps {
  onSelectJuz: (juz: number) => void;
  colors: any;
}

function JuzList({ onSelectJuz, colors }: JuzListProps) {
  const { t } = useTranslation();
  
  return (
    <View style={styles.juzList}>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => (
        <TouchableOpacity
          key={juz}
          onPress={() => onSelectJuz(juz)}
          activeOpacity={0.7}
          style={[styles.juzItem, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Typography variant="h4" color="primary">
            {juz}
          </Typography>
          <Typography variant="caption" color="muted">
            {t('quran.juz')}
          </Typography>
        </TouchableOpacity>
      ))}
    </View>
  );
}

interface BookmarksListProps {
  bookmarks: any[];
  onSelectBookmark: (bookmark: any) => void;
  colors: any;
}

function BookmarksList({ bookmarks, onSelectBookmark, colors }: BookmarksListProps) {
  const { t } = useTranslation();
  
  if (bookmarks.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Icon name="bookmark" size="xl" color={colors.textMuted} />
        <Typography variant="body" color="muted" center style={styles.emptyText}>
          {t('quran.noBookmarks')}
        </Typography>
      </View>
    );
  }

  return (
    <View style={styles.bookmarksList}>
      {bookmarks.map((bookmark, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => onSelectBookmark(bookmark)}
          activeOpacity={0.7}
        >
          <Card variant="default" padding="md" style={styles.bookmarkCard}>
            <View style={styles.bookmarkContent}>
              <Icon name="bookmark" size="md" color={colors.gold} />
              <View style={styles.bookmarkInfo}>
                <Typography variant="label">
                  {SURAH_META[bookmark.surahNumber - 1]?.name}
                </Typography>
                <Typography variant="caption" color="muted">
                  {t('quran.ayah')} {bookmark.ayahNumber}
                </Typography>
              </View>
              <Icon name="chevron-right" size="md" color={colors.textMuted} />
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  progressContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressCenter: {
    alignItems: 'center',
  },
  statsContainer: {
    flex: 1,
    marginLeft: 24,
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  continueCard: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  continueContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueInfo: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    gap: 6,
  },
  tabBadge: {
    marginLeft: 4,
  },
  searchInput: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  surahList: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100,
  },
  surahCard: {
    marginBottom: 8,
  },
  surahContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  surahNumber: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  surahInfo: {
    flex: 1,
    marginLeft: 16,
  },
  surahRight: {
    alignItems: 'flex-end',
  },
  surahProgress: {
    width: 50,
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  surahProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  juzList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  juzItem: {
    width: 70,
    height: 70,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
  },
  bookmarksList: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  bookmarkCard: {
    marginBottom: 8,
  },
  bookmarkContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  bookmarkInfo: {
    flex: 1,
  },
});
