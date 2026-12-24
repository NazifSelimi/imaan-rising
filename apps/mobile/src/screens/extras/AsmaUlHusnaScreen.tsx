/**
 * =============================================================================
 * IMAAN RISING - 99 Names of Allah Screen
 * =============================================================================
 * 
 * Beautiful display of Asma ul Husna (99 Names of Allah) with:
 * - Grid/List view toggle
 * - Search functionality
 * - Detail modal for each name
 * - Audio playback option (placeholder)
 * 
 * =============================================================================
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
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
  SearchInput,
  ContentNotice,
} from '../../components/ui';
import { getLocalizedAsmaUlHusna } from '../../data/asma-ul-husna';
import type { AsmaUlHusna } from '../../types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface AsmaUlHusnaScreenProps {
  navigation: any;
}

type ViewMode = 'grid' | 'list';

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function AsmaUlHusnaScreen({ navigation }: AsmaUlHusnaScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings } = useUserStore();
  
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedName, setSelectedName] = useState<AsmaUlHusna | null>(null);
  const [showModal, setShowModal] = useState(false);
  const names = useMemo(() => getLocalizedAsmaUlHusna(settings.language), [settings.language]);

  // Filter names based on search
  const filteredNames = useMemo(() => {
    if (!searchQuery.trim()) return names;
    
    const query = searchQuery.toLowerCase();
    return names.filter(
      (name) =>
        name.transliteration.toLowerCase().includes(query) ||
        name.meaning.toLowerCase().includes(query) ||
        name.explanation?.toLowerCase().includes(query) ||
        name.number.toString().includes(query)
    );
  }, [names, searchQuery]);

  const openNameDetail = (name: AsmaUlHusna) => {
    setSelectedName(name);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedName(null);
  };

  const navigateToNext = () => {
    if (!selectedName) return;
    const nextIndex = selectedName.number < 99 ? selectedName.number : 0;
    setSelectedName(names[nextIndex]);
  };

  const navigateToPrev = () => {
    if (!selectedName) return;
    const prevIndex = selectedName.number > 1 ? selectedName.number - 2 : 98;
    setSelectedName(names[prevIndex]);
  };

  const renderGridItem = ({ item }: { item: AsmaUlHusna }) => (
    <TouchableOpacity
      onPress={() => openNameDetail(item)}
      activeOpacity={0.8}
      style={styles.gridItemWrapper}
    >
      <Card variant="default" padding="md" style={styles.gridCard}>
        <View style={[styles.numberBadge, { backgroundColor: colors.primary }]}>
          <Typography variant="caption" style={styles.numberText}>
            {item.number}
          </Typography>
        </View>
        
        <Typography variant="arabicMedium" style={[styles.arabicText, { color: colors.primary }]}>
          {item.arabic}
        </Typography>
        
        <Typography variant="label" style={styles.transliteration} numberOfLines={1}>
          {item.transliteration}
        </Typography>
        
        <Typography variant="caption" color="muted" numberOfLines={2} center>
          {item.meaning}
        </Typography>
      </Card>
    </TouchableOpacity>
  );

  const renderListItem = ({ item }: { item: AsmaUlHusna }) => (
    <TouchableOpacity
      onPress={() => openNameDetail(item)}
      activeOpacity={0.7}
    >
      <Card variant="default" padding="md" style={styles.listCard}>
        <View style={styles.listItemContent}>
          <View style={[styles.listNumber, { backgroundColor: colors.backgroundSecondary }]}>
            <Typography variant="label" color="primary">
              {item.number}
            </Typography>
          </View>
          
          <View style={styles.listInfo}>
            <View style={styles.listHeader}>
              <Typography variant="h4">{item.transliteration}</Typography>
              <Typography variant="arabicSmall" color="primary">
                {item.arabic}
              </Typography>
            </View>
            <Typography variant="bodySmall" color="muted">
              {item.meaning}
            </Typography>
          </View>
          
          <Icon name="chevron-right" size="md" color={colors.textMuted} />
        </View>
      </Card>
    </TouchableOpacity>
  );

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
        
        <View style={styles.headerCenter}>
          <Typography variant="h3">{t('asmaUlHusna.title')}</Typography>
          <Typography variant="caption" color="muted">
            {t('asmaUlHusna.subtitle')}
          </Typography>
        </View>
        
        <TouchableOpacity
          onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          style={styles.viewToggle}
        >
          <Icon
            name={viewMode === 'grid' ? 'list' : 'grid'}
            size="md"
            color={colors.text}
          />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <SearchInput
          placeholder={t('asmaUlHusna.search')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />
      </View>

      {/* Names List */}
      <FlatList
        data={filteredNames}
        keyExtractor={(item) => `name-${item.number}`}
        renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
        numColumns={viewMode === 'grid' ? 2 : 1}
        key={viewMode} // Force re-render on view mode change
        contentContainerStyle={styles.flatListContent}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Typography variant="body" color="muted" center>
              {t('asmaUlHusna.noResults')}
            </Typography>
          </View>
        }
      />

      {/* Detail Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            {selectedName && (
              <>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                    <Icon name="x" size="md" color={colors.text} />
                  </TouchableOpacity>
                  
                  <View style={[styles.modalNumber, { backgroundColor: colors.primary }]}>
                    <Typography variant="h4" style={{ color: '#FFFFFF' }}>
                      {selectedName.number}
                    </Typography>
                  </View>
                </View>

                {/* Name Content */}
                <View style={styles.modalBody}>
                  <Typography variant="arabicXL" style={[styles.modalArabic, { color: colors.primary }]}>
                    {selectedName.arabic}
                  </Typography>
                  
                  <Typography variant="h2" style={styles.modalTransliteration}>
                    {selectedName.transliteration}
                  </Typography>
                  
                  <Typography variant="h4" color="gold" style={styles.modalMeaning}>
                    {selectedName.meaning}
                  </Typography>
                  
                  {selectedName.explanation && (
                    <Card variant="muted" padding="md" style={styles.explanationCard}>
                      <Typography variant="body" color="secondary" center>
                        {selectedName.explanation}
                      </Typography>
                    </Card>
                  )}

                  <ContentNotice compact style={styles.noticeCard} />
                </View>

                {/* Navigation */}
                <View style={styles.modalNav}>
                  <TouchableOpacity
                    onPress={navigateToPrev}
                    style={[styles.navButton, { backgroundColor: colors.backgroundSecondary }]}
                  >
                    <Icon name="chevron-left" size="md" color={colors.text} />
                    <Typography variant="label">
                      {t('common.previous')}
                    </Typography>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    onPress={navigateToNext}
                    style={[styles.navButton, { backgroundColor: colors.backgroundSecondary }]}
                  >
                    <Typography variant="label">
                      {t('common.next')}
                    </Typography>
                    <Icon name="chevron-right" size="md" color={colors.text} />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  viewToggle: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  flatListContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  gridItemWrapper: {
    width: CARD_WIDTH,
    marginBottom: 12,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  gridCard: {
    alignItems: 'center',
    borderRadius: 16,
    position: 'relative',
    paddingTop: 28,
  },
  numberBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 11,
    includeFontPadding: false,
  },
  arabicText: {
    marginBottom: 8,
  },
  transliteration: {
    marginBottom: 4,
  },
  listCard: {
    marginBottom: 8,
    borderRadius: 12,
  },
  listItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listNumber: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listInfo: {
    flex: 1,
    marginLeft: 16,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  emptyContainer: {
    paddingVertical: 60,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingBottom: 40,
    minHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalNumber: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalArabic: {
    marginBottom: 16,
  },
  modalTransliteration: {
    marginBottom: 8,
  },
  modalMeaning: {
    marginBottom: 24,
  },
  explanationCard: {
    width: '100%',
    borderRadius: 16,
  },
  noticeCard: {
    width: '100%',
    marginTop: 12,
  },
  modalNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 12,
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
});
