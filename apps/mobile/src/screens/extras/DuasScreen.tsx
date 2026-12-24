/**
 * =============================================================================
 * IMAAN RISING - Duas Collection Screen
 * =============================================================================
 * 
 * Collection of authentic duas organized by categories:
 * - Morning/Evening, Prayer, Sleeping, Eating, Travel, etc.
 * - Detailed view with Arabic, transliteration, translation
 * - Share and favorite functionality
 * 
 * =============================================================================
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Share,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useUserStore } from '../../stores/user.store';
import {
  Typography,
  Card,
  Icon,
  Badge,
  ContentNotice,
  SearchInput,
  Button,
} from '../../components/ui';
import { getLocalizedDuaCategories, getLocalizedDuas, getDuasByCategory, type DuaCategory } from '../../data/duas';
import type { Dua } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface DuasScreenProps {
  navigation: any;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CATEGORY_CARD_WIDTH = (SCREEN_WIDTH - 52) / 2;

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function DuasScreen({ navigation }: DuasScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings } = useUserStore();
  const language = settings.language;
  const duas = useMemo(() => getLocalizedDuas(language), [language]);
  const categories = useMemo(() => getLocalizedDuaCategories(language), [language]);
  
  const [selectedCategory, setSelectedCategory] = useState<DuaCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDua, setExpandedDua] = useState<string | null>(null);

  // Get duas for selected category or search results
  const displayedDuas = useMemo(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return duas.filter(
        (dua) =>
          dua.transliteration.toLowerCase().includes(query) ||
          dua.translation.toLowerCase().includes(query) ||
          dua.occasion.toLowerCase().includes(query)
      );
    }
    
    if (selectedCategory) {
      return getDuasByCategory(selectedCategory, language);
    }
    
    return [];
  }, [selectedCategory, searchQuery, duas, language]);

  const handleShare = async (dua: Dua) => {
    try {
      const message = `${dua.arabic}\n\n${dua.transliteration}\n\n"${dua.translation}"\n\n${t('duas.occasion')}: ${dua.occasion}\n${t('duas.source')}: ${dua.source || t('hadith.reference')}\n\n${t('common.sharedVia')}`;
      await Share.share({ message });
    } catch (error) {
      console.error('[ImaanRising] Share failed:', error);
    }
  };

  const toggleExpand = (duaId: string) => {
    setExpandedDua(expandedDua === duaId ? null : duaId);
  };

  const renderCategoryCard = (category: ReturnType<typeof getLocalizedDuaCategories>[number]) => (
    <TouchableOpacity
      key={category.id}
      onPress={() => {
        setSelectedCategory(category.id);
        setSearchQuery('');
      }}
      activeOpacity={0.8}
    >
      <Card
        variant={selectedCategory === category.id ? 'highlight' : 'default'}
        padding="md"
        style={[styles.categoryCard, { width: CATEGORY_CARD_WIDTH }]}
      >
        <View style={[styles.categoryIcon, { backgroundColor: colors.backgroundSecondary }]}>
          <Icon name={category.icon} size="lg" color={colors.primary} />
        </View>
        <Typography variant="label" style={styles.categoryName}>
          {category.name}
        </Typography>
        <Typography variant="arabicSmall" color="muted">
          {category.arabicName}
        </Typography>
      </Card>
    </TouchableOpacity>
  );

  const renderDuaItem = ({ item: dua }: { item: ReturnType<typeof getLocalizedDuas>[number] }) => {
    const isExpanded = expandedDua === dua.id;
    const category = categories.find((c) => c.id === dua.category);
    
    return (
      <Card variant="default" padding="md" style={styles.duaCard}>
        {/* Header */}
        <TouchableOpacity
          onPress={() => toggleExpand(dua.id)}
          activeOpacity={0.7}
        >
          <View style={styles.duaHeader}>
            <View style={styles.duaHeaderLeft}>
              <Badge variant="outline" size="sm">
                {category?.name || t('duas.title')}
              </Badge>
            </View>
            <Icon
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size="md"
              color={colors.textMuted}
            />
          </View>
          
          {/* Arabic */}
          <Typography
            variant={isExpanded ? 'arabicLarge' : 'arabicMedium'}
            style={[styles.arabicText, { color: colors.primary }]}
          >
            {dua.arabic}
          </Typography>
        </TouchableOpacity>
        
        {/* Expanded Content */}
        {isExpanded && (
          <View style={styles.expandedContent}>
            {/* Transliteration */}
            <View style={styles.section}>
              <Typography variant="caption" color="muted" style={styles.sectionLabel}>
                {t('duas.transliteration')}
              </Typography>
              <Typography variant="body" style={styles.transliteration}>
                {dua.transliteration}
              </Typography>
            </View>
            
            {/* Translation */}
            <View style={styles.section}>
              <Typography variant="caption" color="muted" style={styles.sectionLabel}>
                {t('duas.translation')}
              </Typography>
              <Typography variant="body">
                {dua.translation}
              </Typography>
            </View>
            
            {/* Occasion */}
            <Card variant="muted" padding="sm" style={styles.occasionCard}>
              <View style={styles.occasionContent}>
                <Icon name="calendar" size="sm" color={colors.gold} />
                <Typography variant="bodySmall" color="secondary" style={styles.occasionText}>
                  {dua.occasion}
                </Typography>
              </View>
            </Card>
            
            {/* Source */}
            {dua.source && (
              <Typography variant="caption" color="muted" style={styles.source}>
                {t('duas.source')}: {dua.source}
              </Typography>
            )}

            <ContentNotice compact style={styles.noticeCard} />
            
            {/* Actions */}
            <View style={styles.actions}>
              <Button
                variant="outline"
                size="sm"
                icon="share"
                onPress={() => handleShare(dua)}
              >
                {t('common.share')}
              </Button>
            </View>
          </View>
        )}
        
        {/* Collapsed Preview */}
        {!isExpanded && (
          <Typography variant="bodySmall" color="muted" numberOfLines={2} style={styles.preview}>
            {dua.translation}
          </Typography>
        )}
      </Card>
    );
  };

  return (
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (selectedCategory) {
              setSelectedCategory(null);
            } else {
              navigation.goBack();
            }
          }}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Typography variant="h3">{t('duas.title')}</Typography>
          <Typography variant="caption" color="muted">
            {t('duas.subtitle')}
          </Typography>
        </View>
        
        <View style={styles.placeholder} />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <SearchInput
          placeholder={t('duas.search')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />
      </View>

      {/* Category Selection or Duas List */}
      {!selectedCategory && !searchQuery.trim() ? (
        <ScrollView
          style={styles.categoriesScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.categoriesGrid}>
            {categories.map(renderCategoryCard)}
          </View>
          <View style={styles.bottomPadding} />
        </ScrollView>
      ) : (
        <>
          {/* Category Header */}
          {selectedCategory && !searchQuery.trim() && (
            <View style={styles.categoryHeader}>
              <Typography variant="h4">
                {categories.find((c) => c.id === selectedCategory)?.name}
              </Typography>
              <Badge variant="outline">
                {displayedDuas.length} duas
              </Badge>
            </View>
          )}
          
          {/* Search Results Header */}
          {searchQuery.trim() && (
            <View style={styles.categoryHeader}>
              <Typography variant="h4">
                Search Results
              </Typography>
              <Badge variant="outline">
                {displayedDuas.length} found
              </Badge>
            </View>
          )}
          
          {/* Duas List */}
          <FlatList
            data={displayedDuas}
            keyExtractor={(item) => item.id}
            renderItem={renderDuaItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Icon name="book" size="xl" color={colors.textMuted} />
                <Typography variant="body" color="muted" center style={styles.emptyText}>
                  {searchQuery.trim() ? t('duas.noResults') : t('duas.selectCategory')}
                </Typography>
              </View>
            }
          />
        </>
      )}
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
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  placeholder: {
    width: 40,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  categoriesScroll: {
    flex: 1,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  categoryCard: {
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 20,
    marginBottom: 12,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    marginBottom: 4,
    textAlign: 'center',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  duaCard: {
    marginBottom: 12,
    borderRadius: 16,
  },
  duaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  duaHeaderLeft: {
    flexDirection: 'row',
    gap: 8,
  },
  arabicText: {
    textAlign: 'right',
    lineHeight: 36,
    marginBottom: 8,
  },
  preview: {
    marginTop: 4,
  },
  expandedContent: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  transliteration: {
    fontStyle: 'italic',
    lineHeight: 24,
  },
  occasionCard: {
    borderRadius: 12,
    marginBottom: 12,
  },
  occasionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  occasionText: {
    flex: 1,
  },
  source: {
    marginBottom: 12,
  },
  noticeCard: {
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
  },
  bottomPadding: {
    height: 100,
  },
});
