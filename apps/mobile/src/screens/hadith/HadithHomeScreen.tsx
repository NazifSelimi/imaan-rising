/**
 * =============================================================================
 * IMAAN RISING - Hadith Home Screen
 * =============================================================================
 * 
 * Main Hadith section landing page featuring:
 * - Daily Hadith card
 * - Collection selection (Sahih Bukhari, Sahih Muslim)
 * - Favorites quick access
 * - Recent reading history
 * 
 * =============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Share,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useHadithStore } from '../../stores/hadith.store';
import { useUserStore } from '../../stores/user.store';
import * as HadithService from '../../services/hadith.service';
import {
  Typography,
  Card,
  Icon,
  Badge,
  LoadingSpinner,
  Button,
} from '../../components/ui';
import type { Hadith, HadithCollection, HadithCollectionSummary } from '../../types';

const { width } = Dimensions.get('window');

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface HadithHomeScreenProps {
  navigation: any;
}

const containsArabicScript = (value?: string | null): boolean =>
  Boolean(value && /[\u0600-\u06FF]/.test(value));

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function HadithHomeScreen({ navigation }: HadithHomeScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings: userSettings } = useUserStore();
  const {
    favorites,
    dailyHadith,
    dailyHadithDate,
    setDailyHadith,
    selectedCollection,
    setSelectedCollection,
    collectionSummariesByLanguage,
    setCollectionSummaries,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
  } = useHadithStore();

  const today = new Date().toISOString().split('T')[0];
  const preferredLanguage = userSettings.language;
  const usesCuratedDailyHadith = ['sq', 'mk', 'de', 'bs'].includes(preferredLanguage);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayHadith, setTodayHadith] = useState<Hadith | null>(dailyHadith);
  const [collections, setCollections] = useState<HadithCollectionSummary[]>(
    collectionSummariesByLanguage[preferredLanguage] ?? []
  );

  useEffect(() => {
    loadScreenData();
  }, [preferredLanguage]);

  useEffect(() => {
    const cachedCollections = collectionSummariesByLanguage[preferredLanguage] ?? [];
    if (cachedCollections.length > 0) {
      setCollections(cachedCollections);
      if (!cachedCollections.some((item) => item.slug === selectedCollection)) {
        setSelectedCollection(cachedCollections[0].slug);
      }
    }
  }, [collectionSummariesByLanguage, preferredLanguage, selectedCollection, setSelectedCollection]);

  const loadScreenData = async (forceRefresh = false) => {
    try {
      setLoading(true);

      const cachedCollections = collectionSummariesByLanguage[preferredLanguage] ?? [];
      if (!forceRefresh && cachedCollections.length > 0) {
        setCollections(cachedCollections);
      } else {
        const collectionData = await HadithService.getCollections();
        setCollections(collectionData);
        setCollectionSummaries(preferredLanguage, collectionData);

        if (collectionData.length > 0 && !collectionData.some((item) => item.slug === selectedCollection)) {
          setSelectedCollection(collectionData[0].slug);
        }
      }

      const cachedDailyHadithMatchesCurrentMode =
        dailyHadith &&
        (
          !usesCuratedDailyHadith ||
          (
            dailyHadith.collection === 'encyclopedia' &&
            dailyHadith.datasetLocale === preferredLanguage &&
            !(preferredLanguage === 'mk' && containsArabicScript(dailyHadith.grade))
          )
        );

      if (!forceRefresh && cachedDailyHadithMatchesCurrentMode && dailyHadithDate === today) {
        setTodayHadith(dailyHadith);
      } else {
        const hadith = await HadithService.getDailyHadith();
        setTodayHadith(hadith);
        setDailyHadith(hadith);
      }
    } catch (error) {
      console.error('[ImaanRising] Failed to load daily hadith:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadScreenData(true);
    setRefreshing(false);
  };

  const handleShare = async (hadith: Hadith) => {
    try {
      const message = `${hadith.text}\n\n— ${hadith.reference}\n\n${t('common.sharedVia')}`;
      await Share.share({ message });
    } catch (error) {
      console.error('[ImaanRising] Share failed:', error);
    }
  };

  const toggleFavorite = (hadith: Hadith) => {
    if (isFavorite(hadith.id, hadith.collection)) {
      removeFromFavorites(hadith.id, hadith.collection);
    } else {
      addToFavorites(hadith);
    }
  };

  const navigateToCollection = (collection: HadithCollection) => {
    setSelectedCollection(collection);
    navigation.navigate('HadithBooks', { collection });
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
          <Typography variant="h2">{t('hadith.title')}</Typography>
          <TouchableOpacity
            style={[styles.favoritesButton, { backgroundColor: colors.backgroundSecondary }]}
            onPress={() => navigation.navigate('HadithFavorites')}
          >
            <Icon name="heart" size="sm" color={colors.gold} />
            {favorites.length > 0 && (
              <Badge variant="gold" size="sm" style={styles.badge}>
                {favorites.length}
              </Badge>
            )}
          </TouchableOpacity>
        </View>

        {/* Daily Hadith Card */}
        <View style={styles.section}>
          <Typography variant="label" color="muted" style={styles.sectionTitle}>
            {t('hadith.dailyHadith')}
          </Typography>
          
          {loading ? (
            <Card variant="elevated" padding="lg" style={styles.dailyCard}>
              <View style={styles.loadingContainer}>
                <LoadingSpinner />
              </View>
            </Card>
          ) : todayHadith ? (
            <Card variant="elevated" padding="lg" style={styles.dailyCard}>
              {/* Arabic text */}
              {todayHadith.arabic && (
                <Typography variant="arabicMedium" style={styles.arabicText}>
                  {todayHadith.arabic}
                </Typography>
              )}
              
              {/* English text */}
              <Typography variant="body" style={styles.hadithText}>
                {todayHadith.text.length > 300
                  ? `${todayHadith.text.substring(0, 300)}...`
                  : todayHadith.text}
              </Typography>
              
              {/* Reference */}
              <View style={styles.referenceRow}>
                <Badge variant="outline">
                  {todayHadith.reference}
                </Badge>
                {todayHadith.grade && (
                  <Badge variant="success" size="sm">
                    {todayHadith.grade}
                  </Badge>
                )}
              </View>
              
              {/* Actions */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  onPress={() => toggleFavorite(todayHadith)}
                  style={styles.actionButton}
                >
                  <Icon
                    name={isFavorite(todayHadith.id, todayHadith.collection) ? 'heart-filled' : 'heart'}
                    size="md"
                    color={isFavorite(todayHadith.id, todayHadith.collection) ? colors.gold : colors.textSecondary}
                  />
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={() => handleShare(todayHadith)}
                  style={styles.actionButton}
                >
                  <Icon name="share" size="md" color={colors.textSecondary} />
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={() => navigation.navigate('HadithDetail', { hadith: todayHadith })}
                  style={styles.actionButton}
                >
                  <Icon name="expand" size="md" color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </Card>
          ) : (
            <Card variant="default" padding="lg" style={styles.dailyCard}>
              <Typography variant="body" color="muted" center>
                {t('hadith.failedToLoad')}
              </Typography>
              <Button
                variant="outline"
                size="sm"
                onPress={() => loadScreenData(true)}
                style={styles.retryButton}
              >
                {t('common.retry')}
              </Button>
            </Card>
          )}
        </View>

        {/* Collections */}
        <View style={styles.section}>
          <Typography variant="label" color="muted" style={styles.sectionTitle}>
            {t('hadith.collections')}
          </Typography>
          
          <View style={styles.collectionsGrid}>
            {collections.map((collection) => {
              return (
                <CollectionCard
                  key={`${collection.slug}-${collection.datasetLocale ?? 'default'}`}
                  collection={collection.slug}
                  name={collection.name}
                  arabicName={collection.arabicName}
                  author={collection.author}
                  hadithCount={collection.hadithCount}
                  countLabel={t('hadith.countLabel', { count: collection.hadithCount.toLocaleString() })}
                  isSelected={selectedCollection === collection.slug}
                  onPress={() => navigateToCollection(collection.slug)}
                  colors={colors}
                />
              );
            })}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Typography variant="label" color="muted" style={styles.sectionTitle}>
            {t('hadith.explore')}
          </Typography>
          
          <View style={styles.quickActions}>
            <QuickActionButton
              icon="shuffle"
              label={t('hadith.randomHadith')}
              onPress={() => navigation.navigate('HadithRandom')}
              colors={colors}
            />
            <QuickActionButton
              icon="search"
              label={t('hadith.search')}
              onPress={() => navigation.navigate('HadithSearch')}
              colors={colors}
            />
            <QuickActionButton
              icon="clock"
              label={t('hadith.history')}
              onPress={() => navigation.navigate('HadithHistory')}
              colors={colors}
            />
          </View>
        </View>

        {/* Info Card */}
        <Card variant="muted" padding="md" style={styles.infoCard}>
          <View style={styles.infoContent}>
            <Icon name="info" size="md" color={colors.primary} />
            <View style={styles.infoText}>
              <Typography variant="bodySmall" color="secondary">
                {t('hadith.infoNote')}
              </Typography>
            </View>
          </View>
        </Card>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

interface CollectionCardProps {
  collection: HadithCollection;
  name: string;
  arabicName: string;
  author: string;
  hadithCount: number;
  countLabel: string;
  isSelected: boolean;
  onPress: () => void;
  colors: any;
}

function CollectionCard({
  collection,
  name,
  arabicName,
  author,
  hadithCount,
  countLabel,
  isSelected,
  onPress,
  colors,
}: CollectionCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.collectionCard,
        {
          backgroundColor: isSelected ? colors.primary : colors.card,
          borderColor: isSelected ? colors.primary : colors.border,
        },
      ]}
    >
      <Typography
        variant="arabicSmall"
        style={{ color: isSelected ? '#FFFFFF' : colors.primary }}
      >
        {arabicName}
      </Typography>
      
      <Typography
        variant="h4"
        style={{ color: isSelected ? '#FFFFFF' : colors.text, marginTop: 8 }}
      >
        {name}
      </Typography>
      
      <Typography
        variant="caption"
        style={{ color: isSelected ? 'rgba(255,255,255,0.8)' : colors.textSecondary }}
      >
        {author}
      </Typography>
      
      <View style={styles.hadithCountRow}>
        <Icon
          name="book"
          size="xs"
          color={isSelected ? 'rgba(255,255,255,0.8)' : colors.textMuted}
        />
        <Typography
          variant="caption"
          style={{ 
            color: isSelected ? 'rgba(255,255,255,0.8)' : colors.textMuted,
            marginLeft: 4,
          }}
        >
          {countLabel}
        </Typography>
      </View>
    </TouchableOpacity>
  );
}

interface QuickActionButtonProps {
  icon: string;
  label: string;
  onPress: () => void;
  colors: any;
}

function QuickActionButton({ icon, label, onPress, colors }: QuickActionButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.quickActionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: colors.backgroundSecondary }]}>
        <Icon name={icon} size="md" color={colors.primary} />
      </View>
      <Typography variant="label" style={{ marginTop: 8 }}>
        {label}
      </Typography>
    </TouchableOpacity>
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
  favoritesButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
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
  dailyCard: {
    borderRadius: 16,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  arabicText: {
    textAlign: 'right',
    marginBottom: 16,
    lineHeight: 36,
  },
  hadithText: {
    lineHeight: 24,
    marginBottom: 16,
  },
  referenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 16,
  },
  actionButton: {
    padding: 8,
  },
  retryButton: {
    marginTop: 12,
    alignSelf: 'center',
  },
  collectionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  collectionCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  hadithCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    marginHorizontal: 20,
    marginTop: 24,
    borderRadius: 12,
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoText: {
    flex: 1,
  },
  bottomPadding: {
    height: 100,
  },
});
