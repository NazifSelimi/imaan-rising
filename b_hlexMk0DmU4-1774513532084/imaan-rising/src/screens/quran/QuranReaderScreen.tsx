/**
 * =============================================================================
 * IMAAN RISING - Quran Reader Screen
 * =============================================================================
 * 
 * Full Quran reading experience with:
 * - Arabic text with optional transliteration
 * - Translation in selected language
 * - Audio recitation with verse highlighting
 * - Bookmark and note functionality
 * - Reading progress tracking
 * 
 * LARAVEL BACKEND INTEGRATION:
 * - Reading progress syncs to: POST /api/quran/progress
 * - Bookmarks sync to: POST /api/quran/bookmarks
 * - Notes sync to: POST /api/quran/notes
 * 
 * =============================================================================
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useQuranStore } from '../../stores/quran.store';
import { useUserStore } from '../../stores/user.store';
import { useAudioPlayer } from '../../hooks';
import { QuranService } from '../../services/quran.service';
import {
  Typography,
  ArabicText,
  Icon,
  Card,
  Button,
  BottomSheet,
  ProgressBar,
} from '../../components/ui';
import { Ayah, Surah } from '../../types';
import { SURAH_META, RECITERS } from '../../constants';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface QuranReaderScreenProps {
  navigation: any;
  route: {
    params: {
      surahNumber: number;
      ayahNumber?: number;
      juzNumber?: number;
    };
  };
}

interface AyahWithTranslation extends Ayah {
  translation?: string;
  transliteration?: string;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function QuranReaderScreen({ navigation, route }: QuranReaderScreenProps) {
  const { surahNumber, ayahNumber = 1 } = route.params;
  
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { preferences } = useUserStore();
  const { 
    updateProgress, 
    setLastReadPosition, 
    addBookmark,
    removeBookmark,
    isBookmarked,
    settings,
  } = useQuranStore();

  const scrollViewRef = useRef<ScrollView>(null);
  const ayahRefs = useRef<{ [key: number]: View | null }>({});
  
  // State
  const [surah, setSurah] = useState<Surah | null>(null);
  const [ayahs, setAyahs] = useState<AyahWithTranslation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentAyah, setCurrentAyah] = useState(ayahNumber);
  const [showSettings, setShowSettings] = useState(false);
  const [showAyahOptions, setShowAyahOptions] = useState<number | null>(null);

  // Audio player
  const audio = useAudioPlayer();
  const [isAudioMode, setIsAudioMode] = useState(false);

  // Animations
  const headerOpacity = useRef(new Animated.Value(1)).current;

  // Load surah data
  useEffect(() => {
    loadSurahData();
  }, [surahNumber, preferences.language]);

  const loadSurahData = async () => {
    try {
      setLoading(true);
      
      // Fetch surah info
      const surahInfo = await QuranService.getSurah(surahNumber);
      setSurah(surahInfo);

      // Fetch ayahs with translation
      const surahWithTranslation = await QuranService.getSurahWithTranslation(
        surahNumber,
        getTranslationEdition(preferences.language || 'en')
      );

      // Fetch transliteration if enabled
      let transliterations: string[] = [];
      if (settings.showTransliteration) {
        transliterations = await QuranService.getTransliteration(surahNumber);
      }

      // Combine data
      const combinedAyahs: AyahWithTranslation[] = surahWithTranslation.ayahs.map((ayah, index) => ({
        ...ayah,
        translation: surahWithTranslation.translation?.[index],
        transliteration: transliterations[index],
      }));

      setAyahs(combinedAyahs);

      // Scroll to specific ayah if provided
      if (ayahNumber > 1) {
        setTimeout(() => scrollToAyah(ayahNumber), 500);
      }
    } catch (error) {
      console.error('[ImaanRising] Failed to load surah:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get translation edition code based on language
   * TODO: This should be configurable from settings
   */
  const getTranslationEdition = (lang: string): string => {
    const editions: Record<string, string> = {
      en: 'en.sahih',
      sq: 'sq.ahmeti', // Albanian - Sherif Ahmeti
      tr: 'tr.diyanet', // Turkish - Diyanet
      de: 'de.aburida', // German - Abu Rida
      bs: 'bs.mlivo', // Bosnian
      mk: 'mk.hasan', // Macedonian
    };
    return editions[lang] || 'en.sahih';
  };

  const scrollToAyah = (ayahNum: number) => {
    // In a real implementation, we'd use measure to get position
    // For now, estimate based on average ayah height
    const estimatedPosition = (ayahNum - 1) * 200;
    scrollViewRef.current?.scrollTo({ y: estimatedPosition, animated: true });
  };

  /**
   * Track reading progress when user scrolls past an ayah
   */
  const handleAyahViewed = useCallback((ayahNum: number) => {
    if (ayahNum > currentAyah) {
      setCurrentAyah(ayahNum);
      updateProgress(surahNumber, ayahNum, ayahs.length);
      setLastReadPosition(surahNumber, ayahNum);
    }
  }, [currentAyah, surahNumber, ayahs.length]);

  /**
   * Play audio for a specific ayah
   */
  const playAyahAudio = async (ayahNum: number) => {
    try {
      const audioUrl = QuranService.getAyahAudioUrl(
        surahNumber,
        ayahNum,
        settings.selectedReciter
      );
      await audio.play(audioUrl);
      setCurrentAyah(ayahNum);
      setIsAudioMode(true);
    } catch (error) {
      console.error('[ImaanRising] Failed to play audio:', error);
    }
  };

  /**
   * Play entire surah audio
   */
  const playSurahAudio = async () => {
    await playAyahAudio(currentAyah);
  };

  /**
   * Toggle bookmark for an ayah
   */
  const toggleBookmark = (ayahNum: number) => {
    if (isBookmarked(surahNumber, ayahNum)) {
      removeBookmark(surahNumber, ayahNum);
    } else {
      addBookmark(surahNumber, ayahNum);
    }
  };

  /**
   * Navigate to next/previous surah
   */
  const goToNextSurah = () => {
    if (surahNumber < 114) {
      navigation.replace('QuranReader', { surahNumber: surahNumber + 1 });
    }
  };

  const goToPrevSurah = () => {
    if (surahNumber > 1) {
      navigation.replace('QuranReader', { surahNumber: surahNumber - 1 });
    }
  };

  // Calculate progress for current surah
  const surahProgress = ((currentAyah - 1) / (ayahs.length || 1)) * 100;

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Typography variant="body" color="muted" style={styles.loadingText}>
            {t('common.loading')}
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Typography variant="h4" center>
            {surah?.englishName}
          </Typography>
          <Typography variant="caption" color="muted" center>
            {surah?.englishNameTranslation}
          </Typography>
        </View>

        <TouchableOpacity onPress={() => setShowSettings(true)} style={styles.headerButton}>
          <Icon name="settings" size="md" color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <ProgressBar
          progress={surahProgress}
          height={3}
          color={colors.gold}
        />
      </View>

      {/* Surah Content */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.content}
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          const y = event.nativeEvent.contentOffset.y;
          // Hide header on scroll down
          Animated.timing(headerOpacity, {
            toValue: y > 100 ? 0.9 : 1,
            duration: 200,
            useNativeDriver: true,
          }).start();
        }}
        scrollEventThrottle={16}
      >
        {/* Bismillah (except for Surah At-Tawbah) */}
        {surahNumber !== 9 && (
          <View style={styles.bismillahContainer}>
            <Typography variant="arabic" center style={{ color: colors.primary }}>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </Typography>
          </View>
        )}

        {/* Surah Title */}
        <Card variant="elevated" padding="lg" style={styles.surahTitleCard}>
          <Typography variant="arabic" center style={[styles.surahArabicName, { color: colors.primary }]}>
            {surah?.name}
          </Typography>
          <Typography variant="bodySmall" color="muted" center>
            {surah?.revelationType === 'Meccan' ? t('quran.meccan') : t('quran.medinan')} • {ayahs.length} {t('quran.ayahs')}
          </Typography>
        </Card>

        {/* Ayahs */}
        {ayahs.map((ayah, index) => (
          <AyahCard
            key={ayah.number}
            ayah={ayah}
            index={index}
            isPlaying={isAudioMode && currentAyah === ayah.numberInSurah}
            isBookmarked={isBookmarked(surahNumber, ayah.numberInSurah)}
            showTransliteration={settings.showTransliteration}
            showTranslation={settings.showTranslation}
            fontSize={settings.arabicFontSize}
            onPlay={() => playAyahAudio(ayah.numberInSurah)}
            onBookmark={() => toggleBookmark(ayah.numberInSurah)}
            onOptions={() => setShowAyahOptions(ayah.numberInSurah)}
            onViewed={() => handleAyahViewed(ayah.numberInSurah)}
            colors={colors}
          />
        ))}

        {/* Surah Navigation */}
        <View style={styles.surahNavigation}>
          {surahNumber > 1 && (
            <Button
              onPress={goToPrevSurah}
              variant="outline"
              icon={<Icon name="chevron-left" size="sm" color={colors.primary} />}
            >
              {SURAH_META[surahNumber - 2]?.name || 'Previous'}
            </Button>
          )}
          
          {surahNumber < 114 && (
            <Button
              onPress={goToNextSurah}
              variant="outline"
              icon={<Icon name="chevron-right" size="sm" color={colors.primary} />}
              iconPosition="right"
            >
              {SURAH_META[surahNumber]?.name || 'Next'}
            </Button>
          )}
        </View>

        {/* Bottom padding */}
        <View style={{ height: 150 }} />
      </ScrollView>

      {/* Audio Player Bar (when playing) */}
      {isAudioMode && (
        <View style={[styles.audioBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <View style={styles.audioInfo}>
            <Typography variant="label">
              {t('quran.ayah')} {currentAyah}
            </Typography>
            <Typography variant="caption" color="muted">
              {RECITERS.find(r => r.id === settings.selectedReciter)?.name || 'Reciter'}
            </Typography>
          </View>

          <View style={styles.audioControls}>
            <TouchableOpacity onPress={() => playAyahAudio(Math.max(1, currentAyah - 1))}>
              <Icon name="skip-back" size="md" color={colors.text} />
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => audio.isPlaying ? audio.pause() : audio.resume()}
              style={[styles.playButton, { backgroundColor: colors.primary }]}
            >
              <Icon
                name={audio.isPlaying ? 'pause' : 'play'}
                size="md"
                color="#FFFFFF"
              />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => playAyahAudio(Math.min(ayahs.length, currentAyah + 1))}>
              <Icon name="skip-forward" size="md" color={colors.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => { audio.stop(); setIsAudioMode(false); }}>
            <Icon name="x" size="md" color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      {/* Settings Bottom Sheet */}
      <BottomSheet
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        title={t('quran.readerSettings')}
      >
        <ReaderSettings colors={colors} />
      </BottomSheet>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

interface AyahCardProps {
  ayah: AyahWithTranslation;
  index: number;
  isPlaying: boolean;
  isBookmarked: boolean;
  showTransliteration: boolean;
  showTranslation: boolean;
  fontSize: number;
  onPlay: () => void;
  onBookmark: () => void;
  onOptions: () => void;
  onViewed: () => void;
  colors: any;
}

function AyahCard({
  ayah,
  index,
  isPlaying,
  isBookmarked,
  showTransliteration,
  showTranslation,
  fontSize,
  onPlay,
  onBookmark,
  onOptions,
  onViewed,
  colors,
}: AyahCardProps) {
  const viewRef = useRef<View>(null);

  // Call onViewed when component becomes visible
  useEffect(() => {
    // Simple visibility check - in production, use IntersectionObserver equivalent
    const timer = setTimeout(onViewed, 1000 + index * 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View
      ref={viewRef}
      style={[
        styles.ayahCard,
        isPlaying && { backgroundColor: colors.prayerHighlight },
      ]}
    >
      {/* Ayah Number */}
      <View style={styles.ayahHeader}>
        <View style={[styles.ayahNumber, { backgroundColor: colors.backgroundSecondary }]}>
          <Typography variant="caption" color="primary">
            {ayah.numberInSurah}
          </Typography>
        </View>

        <View style={styles.ayahActions}>
          <TouchableOpacity onPress={onPlay} style={styles.ayahAction}>
            <Icon name="play" size="sm" color={colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onBookmark} style={styles.ayahAction}>
            <Icon
              name="bookmark"
              size="sm"
              color={isBookmarked ? colors.gold : colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Arabic Text */}
      <View style={styles.ayahArabic}>
        <ArabicText style={{ fontSize, lineHeight: fontSize * 2 }}>
          {ayah.text}
        </ArabicText>
      </View>

      {/* Transliteration */}
      {showTransliteration && ayah.transliteration && (
        <Typography variant="body" color="secondary" style={styles.transliteration}>
          {ayah.transliteration}
        </Typography>
      )}

      {/* Translation */}
      {showTranslation && ayah.translation && (
        <Typography variant="bodySmall" color="muted" style={styles.translation}>
          {ayah.translation}
        </Typography>
      )}
    </View>
  );
}

function ReaderSettings({ colors }: { colors: any }) {
  const { t } = useTranslation();
  const { settings, updateSettings } = useQuranStore();

  return (
    <View style={styles.settingsContent}>
      {/* Font Size */}
      <View style={styles.settingItem}>
        <Typography variant="label">{t('quran.arabicFontSize')}</Typography>
        <View style={styles.fontSizeControls}>
          <TouchableOpacity
            onPress={() => updateSettings({ arabicFontSize: Math.max(20, settings.arabicFontSize - 2) })}
            style={[styles.fontSizeButton, { backgroundColor: colors.backgroundSecondary }]}
          >
            <Icon name="minus" size="sm" color={colors.text} />
          </TouchableOpacity>
          <Typography variant="h4" style={styles.fontSizeValue}>
            {settings.arabicFontSize}
          </Typography>
          <TouchableOpacity
            onPress={() => updateSettings({ arabicFontSize: Math.min(48, settings.arabicFontSize + 2) })}
            style={[styles.fontSizeButton, { backgroundColor: colors.backgroundSecondary }]}
          >
            <Icon name="plus" size="sm" color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Show Transliteration Toggle */}
      <TouchableOpacity
        style={styles.settingItem}
        onPress={() => updateSettings({ showTransliteration: !settings.showTransliteration })}
      >
        <Typography variant="label">{t('quran.showTransliteration')}</Typography>
        <View
          style={[
            styles.toggle,
            {
              backgroundColor: settings.showTransliteration ? colors.primary : colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.toggleThumb,
              {
                transform: [{ translateX: settings.showTransliteration ? 20 : 0 }],
              },
            ]}
          />
        </View>
      </TouchableOpacity>

      {/* Show Translation Toggle */}
      <TouchableOpacity
        style={styles.settingItem}
        onPress={() => updateSettings({ showTranslation: !settings.showTranslation })}
      >
        <Typography variant="label">{t('quran.showTranslation')}</Typography>
        <View
          style={[
            styles.toggle,
            {
              backgroundColor: settings.showTranslation ? colors.primary : colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.toggleThumb,
              {
                transform: [{ translateX: settings.showTranslation ? 20 : 0 }],
              },
            ]}
          />
        </View>
      </TouchableOpacity>

      {/* Reciter Selection */}
      <View style={styles.settingItem}>
        <Typography variant="label">{t('quran.reciter')}</Typography>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reciterList}>
        {RECITERS.map((reciter) => (
          <TouchableOpacity
            key={reciter.id}
            onPress={() => updateSettings({ selectedReciter: reciter.id })}
            style={[
              styles.reciterItem,
              {
                backgroundColor:
                  settings.selectedReciter === reciter.id
                    ? colors.primary
                    : colors.backgroundSecondary,
              },
            ]}
          >
            <Typography
              variant="bodySmall"
              style={{
                color: settings.selectedReciter === reciter.id ? '#FFFFFF' : colors.text,
              }}
            >
              {reciter.name}
            </Typography>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  progressContainer: {
    paddingHorizontal: 20,
  },
  content: {
    flex: 1,
  },
  bismillahContainer: {
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  surahTitleCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  surahArabicName: {
    fontSize: 36,
    marginBottom: 8,
  },
  ayahCard: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  ayahHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ayahNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ayahActions: {
    flexDirection: 'row',
    gap: 8,
  },
  ayahAction: {
    padding: 8,
  },
  ayahArabic: {
    marginBottom: 12,
  },
  transliteration: {
    fontStyle: 'italic',
    marginBottom: 8,
  },
  translation: {
    lineHeight: 22,
  },
  surahNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 32,
    gap: 16,
  },
  audioBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  audioInfo: {
    flex: 1,
  },
  audioControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsContent: {
    paddingBottom: 24,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  fontSizeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  fontSizeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fontSizeValue: {
    minWidth: 30,
    textAlign: 'center',
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    padding: 4,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  reciterList: {
    marginTop: 8,
  },
  reciterItem: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
});
