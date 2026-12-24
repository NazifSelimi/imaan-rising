/**
 * =============================================================================
 * IMAAN RISING - Hadith List Screen
 * =============================================================================
 * 
 * Shows list of hadiths within a specific book/chapter.
 * 
 * =============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Share,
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
} from '../../components/ui';
import type { Hadith, HadithCollection } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface HadithListScreenProps {
  navigation: any;
  route: {
    params: {
      collection: HadithCollection;
      bookNumber: number;
      bookName: string;
    };
  };
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function HadithListScreen({ navigation, route }: HadithListScreenProps) {
  const { collection, bookNumber, bookName } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings } = useUserStore();
  
  const {
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    addToHistory,
    getHadithsByBook: getCachedHadithsByBook,
    setHadithsByBook,
  } = useHadithStore();
  
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHadiths();
  }, [collection, bookNumber, settings.language]);

  const loadHadiths = async (forceRefresh = false) => {
    try {
      const cachedHadiths = getCachedHadithsByBook(settings.language, collection, bookNumber);
      if (!forceRefresh && cachedHadiths) {
        setHadiths(cachedHadiths);
        setLoading(false);
        return;
      }

      setLoading(true);
      const data = await HadithService.getHadithsByBook(collection, bookNumber);
      setHadiths(data);
      setHadithsByBook(settings.language, collection, bookNumber, data);
    } catch (error) {
      console.error('[ImaanRising] Failed to load hadiths:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHadiths(true);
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

  const navigateToDetail = (hadith: Hadith) => {
    addToHistory(hadith);
    navigation.navigate('HadithDetail', { hadith });
  };

  const renderHadithItem = ({ item }: { item: Hadith }) => (
    <TouchableOpacity
      onPress={() => navigateToDetail(item)}
      activeOpacity={0.8}
    >
      <Card variant="default" padding="md" style={styles.hadithCard}>
        {/* Header */}
        <View style={styles.hadithHeader}>
          <Badge variant="outline" size="sm">
            #{item.hadithNumber}
          </Badge>
          {item.grade && (
            <Badge variant="success" size="sm">
              {item.grade}
            </Badge>
          )}
        </View>
        
        {/* Text Preview */}
        <Typography variant="body" numberOfLines={4} style={styles.hadithText}>
          {item.text}
        </Typography>
        
        {/* Reference */}
        <Typography variant="caption" color="muted" style={styles.reference}>
          {item.reference}
        </Typography>
        
        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={() => toggleFavorite(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon
              name={isFavorite(item.id, item.collection) ? 'heart-filled' : 'heart'}
              size="sm"
              color={isFavorite(item.id, item.collection) ? colors.gold : colors.textMuted}
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => handleShare(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="share" size="sm" color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      </Card>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Typography variant="body" color="muted" style={styles.loadingText}>
            {t('hadith.loadingHadiths')}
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
        
        <View style={styles.headerText}>
          <Typography variant="h3" numberOfLines={1}>{bookName}</Typography>
          <Typography variant="caption" color="muted">
            {`${t('hadith.bookLabel', { number: bookNumber })} • ${t('hadith.countLabel', { count: hadiths.length.toLocaleString() })}`}
          </Typography>
        </View>
      </View>

      {/* Hadiths List */}
      <FlatList
        data={hadiths}
        keyExtractor={(item) => `hadith-${item.id}`}
        renderItem={renderHadithItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="book" size="xl" color={colors.textMuted} />
            <Typography variant="body" color="muted" center style={styles.emptyText}>
              {t('hadith.noHadithsFound')}
            </Typography>
          </View>
        }
      />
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
  headerText: {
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
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  hadithCard: {
    marginBottom: 12,
  },
  hadithHeader: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  hadithText: {
    lineHeight: 24,
  },
  reference: {
    marginTop: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 20,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
  },
});
