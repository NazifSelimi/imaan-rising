/**
 * =============================================================================
 * IMAAN RISING - Hadith Detail Screen
 * =============================================================================
 * 
 * Full view of a single hadith with sharing and favorite options.
 * 
 * =============================================================================
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useHadithStore } from '../../stores/hadith.store';
import {
  Typography,
  Card,
  Icon,
  Badge,
  Button,
  Divider,
} from '../../components/ui';
import type { Hadith } from '../../types';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface HadithDetailScreenProps {
  navigation: any;
  route: {
    params: {
      hadith: Hadith;
    };
  };
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function HadithDetailScreen({ navigation, route }: HadithDetailScreenProps) {
  const { hadith } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();
  
  const {
    addToFavorites,
    removeFromFavorites,
    isFavorite,
  } = useHadithStore();

  const collectionInfo = {
    arabicName:
      hadith.collection === 'bukhari'
        ? 'صحيح البخاري'
        : hadith.collection === 'muslim'
          ? 'صحيح مسلم'
          : 'موسوعة الأحاديث النبوية',
    author:
      hadith.collection === 'bukhari'
        ? 'Imam Muhammad al-Bukhari'
        : hadith.collection === 'muslim'
          ? 'Imam Muslim ibn al-Hajjaj'
          : 'Curated multilingual sources',
  };
  const collectionTitle = t(`hadith.${hadith.collection}`);
  const isCurrentlyFavorite = isFavorite(hadith.id, hadith.collection);

  const handleShare = async () => {
    try {
      const message = `${hadith.arabic ? hadith.arabic + '\n\n' : ''}${hadith.text}\n\n— ${hadith.reference}\n\n${t('common.sharedVia')}`;
      await Share.share({ message });
    } catch (error) {
      console.error('[ImaanRising] Share failed:', error);
    }
  };

  const toggleFavorite = () => {
    if (isCurrentlyFavorite) {
      removeFromFavorites(hadith.id, hadith.collection);
    } else {
      addToFavorites(hadith);
    }
  };

  const copyToClipboard = async () => {
    // In a real app, use Clipboard API
    // For now, use share as fallback
    handleShare();
  };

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
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={toggleFavorite}
            style={styles.headerButton}
          >
            <Icon
              name={isCurrentlyFavorite ? 'heart-filled' : 'heart'}
              size="md"
              color={isCurrentlyFavorite ? colors.gold : colors.text}
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleShare}
            style={styles.headerButton}
          >
            <Icon name="share" size="md" color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Collection Info */}
        <View style={styles.collectionInfo}>
          <Typography variant="arabicSmall" color="primary">
            {collectionInfo.arabicName}
          </Typography>
          <Typography variant="h4" style={styles.collectionName}>
            {collectionTitle}
          </Typography>
          <Typography variant="caption" color="muted">
            {collectionInfo.author}
          </Typography>
        </View>

        <Divider style={styles.divider} />

        {/* Hadith Number & Grade */}
        <View style={styles.metaRow}>
          <Badge variant="primary" size="md">
            {t('hadith.hadithNumber', { number: hadith.hadithNumber })}
          </Badge>
          {hadith.grade && (
            <Badge variant="success" size="md">
              {hadith.grade}
            </Badge>
          )}
        </View>

        {/* Arabic Text */}
        {hadith.arabic && (
          <Card variant="elevated" padding="lg" style={styles.arabicCard}>
            <Typography variant="arabicLarge" style={styles.arabicText}>
              {hadith.arabic}
            </Typography>
          </Card>
        )}

        {/* Translation */}
        <Card variant="default" padding="lg" style={styles.textCard}>
          {hadith.title && (
            <Typography variant="h4" style={styles.curatedTitle}>
              {hadith.title}
            </Typography>
          )}
          <Typography variant="bodyLarge" style={styles.hadithText}>
            {hadith.text}
          </Typography>
        </Card>

        {hadith.explanation && (
          <Card variant="muted" padding="md" style={styles.referenceCard}>
            <View style={styles.referenceContent}>
              <Icon name="info" size="md" color={colors.primary} />
              <View style={styles.referenceText}>
                <Typography variant="caption" color="muted">
                  {t('hadith.explanation')}
                </Typography>
                <Typography variant="body">
                  {hadith.explanation}
                </Typography>
              </View>
            </View>
          </Card>
        )}

        {hadith.benefits && (
          <Card variant="muted" padding="md" style={styles.referenceCard}>
            <View style={styles.referenceContent}>
              <Icon name="star" size="md" color={colors.primary} />
              <View style={styles.referenceText}>
                <Typography variant="caption" color="muted">
                  {t('hadith.benefits')}
                </Typography>
                <Typography variant="body">
                  {hadith.benefits}
                </Typography>
              </View>
            </View>
          </Card>
        )}

        {/* Narrator */}
        {hadith.narrator && (
          <Card variant="muted" padding="md" style={styles.narratorCard}>
            <View style={styles.narratorContent}>
              <Icon name="user" size="md" color={colors.primary} />
              <View style={styles.narratorText}>
                <Typography variant="caption" color="muted">
                  {t('hadith.narrator')}
                </Typography>
                <Typography variant="body">
                  {hadith.narrator}
                </Typography>
              </View>
            </View>
          </Card>
        )}

        {/* Reference */}
        <Card variant="muted" padding="md" style={styles.referenceCard}>
          <View style={styles.referenceContent}>
            <Icon name="book" size="md" color={colors.primary} />
            <View style={styles.referenceText}>
              <Typography variant="caption" color="muted">
                {t('hadith.reference')}
              </Typography>
              <Typography variant="body">
                {hadith.reference}
              </Typography>
              {hadith.collection !== 'encyclopedia' && (
                <Typography variant="caption" color="muted" style={styles.bookInfo}>
                  {`${t('hadith.bookLabel', { number: hadith.bookNumber })}: ${hadith.bookName}`}
                </Typography>
              )}
            </View>
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            variant={isCurrentlyFavorite ? 'outline' : 'primary'}
            icon={isCurrentlyFavorite ? 'heart-filled' : 'heart'}
            onPress={toggleFavorite}
            style={styles.actionButton}
          >
            {isCurrentlyFavorite ? t('hadith.removeFromFavorites') : t('hadith.addToFavorites')}
          </Button>
          
          <Button
            variant="outline"
            icon="share"
            onPress={handleShare}
            style={styles.actionButton}
          >
            {t('common.share')}
          </Button>
          
          <Button
            variant="ghost"
            icon="copy"
            onPress={copyToClipboard}
            style={styles.actionButton}
          >
            {t('common.copy')}
          </Button>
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  collectionInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  collectionName: {
    marginTop: 4,
  },
  divider: {
    marginVertical: 20,
    marginHorizontal: 20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  arabicCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
  },
  arabicText: {
    textAlign: 'right',
    lineHeight: 44,
  },
  textCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
  },
  hadithText: {
    lineHeight: 28,
  },
  curatedTitle: {
    marginBottom: 12,
  },
  narratorCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
  },
  narratorContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  narratorText: {
    flex: 1,
  },
  referenceCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 12,
  },
  referenceContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  referenceText: {
    flex: 1,
  },
  bookInfo: {
    marginTop: 4,
  },
  actionsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  actionButton: {
    width: '100%',
  },
  bottomPadding: {
    height: 100,
  },
});
