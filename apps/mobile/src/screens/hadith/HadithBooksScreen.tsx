/**
 * =============================================================================
 * IMAAN RISING - Hadith Books Screen
 * =============================================================================
 * 
 * Shows list of books/chapters within a hadith collection.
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
  SearchInput,
  LoadingSpinner,
} from '../../components/ui';
import { HADITH_COLLECTIONS } from '../../constants';
import type { HadithBook, HadithCollection } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface HadithBooksScreenProps {
  navigation: any;
  route: {
    params: {
      collection: HadithCollection;
    };
  };
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function HadithBooksScreen({ navigation, route }: HadithBooksScreenProps) {
  const { collection } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings } = useUserStore();
  const {
    getBooks: getCachedBooks,
    setBooks: setCachedBooks,
  } = useHadithStore();
  
  const [books, setBooks] = useState<HadithBook[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<HadithBook[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const collectionInfo = HADITH_COLLECTIONS[collection];
  const collectionTitle =
    collection === 'encyclopedia'
      ? t('hadith.encyclopedia')
      : t(`hadith.${collection}`);

  useEffect(() => {
    loadBooks();
  }, [collection, settings.language]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = books.filter((book) =>
        book.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.number.toString().includes(searchQuery)
      );
      setFilteredBooks(filtered);
    } else {
      setFilteredBooks(books);
    }
  }, [searchQuery, books]);

  const loadBooks = async (forceRefresh = false) => {
    try {
      const cachedBooks = getCachedBooks(settings.language, collection);
      if (!forceRefresh && cachedBooks) {
        setBooks(cachedBooks);
        setFilteredBooks(cachedBooks);
        setLoading(false);
        return;
      }

      setLoading(true);
      const data = await HadithService.getBooks(collection);
      setBooks(data);
      setFilteredBooks(data);
      setCachedBooks(settings.language, collection, data);
    } catch (error) {
      console.error('[ImaanRising] Failed to load hadith books:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBooks(true);
    setRefreshing(false);
  };

  const navigateToBook = (book: HadithBook) => {
    navigation.navigate('HadithList', {
      collection,
      bookNumber: book.number,
      bookName: book.name,
    });
  };

  const renderBookItem = ({ item, index }: { item: HadithBook; index: number }) => (
    <TouchableOpacity
      onPress={() => navigateToBook(item)}
      activeOpacity={0.7}
    >
      <Card variant="default" padding="md" style={styles.bookCard}>
        <View style={styles.bookContent}>
          <View style={[styles.bookNumber, { backgroundColor: colors.backgroundSecondary }]}>
            <Typography variant="label" color="primary">
              {item.number}
            </Typography>
          </View>
          
          <View style={styles.bookInfo}>
            <Typography variant="h4" numberOfLines={2}>
              {item.name}
            </Typography>
            <Typography variant="caption" color="muted" style={styles.hadithCount}>
              {t('hadith.countLabel', { count: item.hadithCount.toLocaleString() })}
            </Typography>
          </View>
          
          <Icon name="chevron-right" size="md" color={colors.textMuted} />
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
            {t('hadith.loadingBooks')}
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
          <Typography variant="h3">{collectionTitle}</Typography>
          <Typography variant="caption" color="muted">
            {collectionInfo.author}
          </Typography>
        </View>
        
        <Typography variant="arabicSmall" color="primary">
          {collectionInfo.arabicName}
        </Typography>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <SearchInput
          placeholder={t('hadith.searchBooks')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />
      </View>

      {/* Books List */}
      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => `book-${item.number}`}
        renderItem={renderBookItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Typography variant="body" color="muted" center>
              {searchQuery ? t('hadith.noBooksFound') : t('hadith.noBooksAvailable')}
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
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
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
  bookCard: {
    marginBottom: 8,
  },
  bookContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookNumber: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookInfo: {
    flex: 1,
    marginLeft: 16,
  },
  hadithCount: {
    marginTop: 4,
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
});
