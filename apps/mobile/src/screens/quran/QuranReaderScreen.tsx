import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { useQuranStore } from '../../stores/quran.store';
import { useUserStore } from '../../stores/user.store';
import { useAudioPlayer } from '../../hooks';
import { QuranService } from '../../services/quran.service';
import {
  ArabicText,
  BottomSheet,
  Button,
  Card,
  Icon,
  ProgressBar,
  Typography,
} from '../../components/ui';
import { Ayah, Surah } from '../../types';
import { DEFAULT_TRANSLATIONS, RECITERS, SURAH_META } from '../../constants';

interface QuranReaderScreenProps {
  navigation: any;
  route: {
    params: {
      surahNumber?: number;
      ayahNumber?: number;
    };
  };
}

interface AyahWithTranslation extends Ayah {
  translation?: string;
  transliteration?: string;
}

export function QuranReaderScreen({ navigation, route }: QuranReaderScreenProps) {
  const { surahNumber = 1, ayahNumber = 1 } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { preferences } = useUserStore();
  const {
    updateProgress,
    setLastReadPosition,
    addBookmark,
    removeBookmark,
    isBookmarked,
    settings,
    updateSettings,
  } = useQuranStore();

  const audio = useAudioPlayer();
  const playRequestRef = useRef(0);
  const syncedRouteRef = useRef<string | null>(null);
  const stopAudioSessionRef = useRef<(() => Promise<void>) | null>(null);

  const [surah, setSurah] = useState<Surah | null>(null);
  const [ayahs, setAyahs] = useState<AyahWithTranslation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentAyahNumber, setCurrentAyahNumber] = useState(ayahNumber);
  const [selectedAudioAyah, setSelectedAudioAyah] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAyahDetails, setShowAyahDetails] = useState(false);

  const currentAyah = useMemo(
    () => ayahs.find((ayah) => ayah.numberInSurah === currentAyahNumber) ?? null,
    [ayahs, currentAyahNumber]
  );

  const currentAyahIndex = useMemo(
    () => ayahs.findIndex((ayah) => ayah.numberInSurah === currentAyahNumber),
    [ayahs, currentAyahNumber]
  );

  const translationEdition = useMemo(() => {
    const language = preferences.language || 'en';
    return preferences.quranTranslation || DEFAULT_TRANSLATIONS[language] || 'en.sahih';
  }, [preferences.language, preferences.quranTranslation]);

  const stopAudioSession = useCallback(async () => {
    playRequestRef.current += 1;

    try {
      await audio.stop();
    } catch {
      // Ignore stop failures when no sound is loaded.
    }

    setSelectedAudioAyah(null);
  }, [audio]);

  useEffect(() => {
    stopAudioSessionRef.current = stopAudioSession;
  }, [stopAudioSession]);

  const loadSurahData = useCallback(async () => {
    try {
      setLoading(true);

      const surahInfo = await QuranService.getSurah(surahNumber);
      setSurah(surahInfo);

      const surahWithTranslation = await QuranService.getSurahWithTranslation(
        surahNumber,
        translationEdition,
        settings.showTransliteration
      );

      setAyahs(
        surahWithTranslation.ayahs.map((ayah) => ({
          ...ayah,
          translation: ayah.translation,
          transliteration: ayah.transliteration,
        }))
      );
    } catch (error) {
      console.error('[ImaanRising] Failed to load surah:', error);
    } finally {
      setLoading(false);
    }
  }, [settings.showTransliteration, surahNumber, translationEdition]);

  useEffect(() => {
    void loadSurahData();
  }, [loadSurahData]);

  useEffect(() => {
    const routeKey = `${surahNumber}:${ayahNumber}`;

    if (syncedRouteRef.current === routeKey) {
      return;
    }

    syncedRouteRef.current = routeKey;
    setCurrentAyahNumber(ayahNumber);
    void stopAudioSession();
    // Only re-sync when the incoming route target actually changes.
    // This protects local ayah navigation from unrelated rerenders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ayahNumber, surahNumber]);

  useEffect(() => {
    if (!currentAyah) {
      return;
    }

    updateProgress(surahNumber, currentAyah.numberInSurah, ayahs.length);
    setLastReadPosition(surahNumber, currentAyah.numberInSurah);
  }, [ayahs.length, currentAyah, setLastReadPosition, surahNumber, updateProgress]);

  useEffect(() => {
    return () => {
      void stopAudioSessionRef.current?.();
    };
  }, []);

  const toggleBookmark = () => {
    if (!currentAyah) {
      return;
    }

    if (isBookmarked(surahNumber, currentAyah.numberInSurah)) {
      removeBookmark(surahNumber, currentAyah.numberInSurah);
    } else {
      addBookmark(surahNumber, currentAyah.numberInSurah);
    }
  };

  const goToAyah = async (nextAyahNumber: number) => {
    if (nextAyahNumber < 1 || nextAyahNumber > ayahs.length) {
      return;
    }

    await stopAudioSession();
    setCurrentAyahNumber(nextAyahNumber);
  };

  const goToPreviousAyah = async () => {
    if (currentAyahNumber > 1) {
      await goToAyah(currentAyahNumber - 1);
      return;
    }

    if (surahNumber > 1) {
      await stopAudioSession();
      navigation.replace('QuranReader', {
        surahNumber: surahNumber - 1,
      });
    }
  };

  const goToNextAyah = async () => {
    if (currentAyahNumber < ayahs.length) {
      await goToAyah(currentAyahNumber + 1);
      return;
    }

    if (surahNumber < 114) {
      await stopAudioSession();
      navigation.replace('QuranReader', {
        surahNumber: surahNumber + 1,
        ayahNumber: 1,
      });
    }
  };

  const playCurrentAyah = async () => {
    if (!currentAyah) {
      return;
    }

    const requestId = ++playRequestRef.current;
    setSelectedAudioAyah(currentAyah.numberInSurah);

    try {
      try {
        await audio.stop();
      } catch {
        // Ignore stop failures before loading a new ayah.
      }

      const audioUrl = await QuranService.getAyahAudio(
        surahNumber,
        currentAyah.numberInSurah,
        settings.selectedReciter,
        currentAyah.numberInQuran
      );

      if (requestId !== playRequestRef.current) {
        return;
      }

      await audio.play(audioUrl);

      if (requestId !== playRequestRef.current) {
        await audio.stop().catch(() => undefined);
      }
    } catch (error) {
      console.error('[ImaanRising] Failed to play audio:', error);
    }
  };

  const handlePrimaryAudioPress = async () => {
    if (!currentAyah) {
      return;
    }

    if (selectedAudioAyah === currentAyah.numberInSurah && audio.isPlaying) {
      await audio.pause();
      return;
    }

    if (selectedAudioAyah === currentAyah.numberInSurah && !audio.isPlaying && !audio.isLoading) {
      await audio.resume();
      return;
    }

    await playCurrentAyah();
  };

  const handleAudioClose = async () => {
    await stopAudioSession();
  };

  const progress = ayahs.length > 0 ? (currentAyahNumber / ayahs.length) * 100 : 0;

  if (loading || !currentAyah) {
    return (
      <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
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
    <SafeAreaView edges={[]} style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Icon name="arrow-left" size="md" color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Typography variant="h4" center>
            {surah?.englishName}
          </Typography>
          <Typography variant="caption" color="muted" center>
            {t('quran.ayah')} {currentAyah.numberInSurah} / {ayahs.length}
          </Typography>
        </View>

        <TouchableOpacity onPress={() => setShowSettings(true)} style={styles.headerButton}>
          <Icon name="settings" size="md" color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.progressContainer}>
        <ProgressBar progress={progress} height={4} color={colors.gold} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <Card variant="elevated" padding="lg" style={styles.focusCard}>
          <View style={styles.focusHeader}>
            <View style={[styles.ayahBadge, { backgroundColor: colors.backgroundSecondary }]}>
              <Typography variant="caption" color="primary">
                {currentAyah.numberInSurah}
              </Typography>
            </View>

            <View style={styles.focusActions}>
              <TouchableOpacity
                onPress={() => setShowAyahDetails(true)}
                style={[styles.iconButton, { backgroundColor: colors.backgroundSecondary }]}
              >
                <Icon name="info" size="sm" color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={toggleBookmark}
                style={[styles.iconButton, { backgroundColor: colors.backgroundSecondary }]}
              >
                <Icon
                  name="bookmark"
                  size="sm"
                  color={isBookmarked(surahNumber, currentAyah.numberInSurah) ? colors.gold : colors.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>

          <Typography variant="caption" color="muted" center style={styles.metaLabel}>
            {surah?.revelationType === 'Meccan' ? t('quran.meccan') : t('quran.medinan')} • Juz {currentAyah.juz} • Page {currentAyah.page}
          </Typography>

          <View style={styles.arabicBlock}>
            <ArabicText style={{ fontSize: settings.arabicFontSize, lineHeight: settings.arabicFontSize * 2 }}>
              {currentAyah.text}
            </ArabicText>
          </View>

          {settings.showTransliteration && currentAyah.transliteration ? (
            <Typography variant="body" color="secondary" style={styles.transliteration}>
              {currentAyah.transliteration}
            </Typography>
          ) : null}

          {settings.showTranslation && currentAyah.translation ? (
            <Typography variant="bodySmall" color="muted" style={styles.translation}>
              {currentAyah.translation}
            </Typography>
          ) : null}
        </Card>

        <View style={styles.primaryActions}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.controlButton, styles.secondaryControl, { borderColor: colors.primary, backgroundColor: colors.card }]}
            onPress={() => { void goToPreviousAyah(); }}
          >
            <Icon name="chevron-left" size="sm" color={colors.primary} />
            <Typography variant="label" style={{ color: colors.primary }}>
              {t('quran.previousAyah')}
            </Typography>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.controlButton, styles.primaryControl, { backgroundColor: colors.primary }]}
            onPress={() => { void handlePrimaryAudioPress(); }}
          >
            <Icon
              name={audio.isLoading ? 'clock' : selectedAudioAyah === currentAyah.numberInSurah && audio.isPlaying ? 'pause' : 'play'}
              size="sm"
              color="#FFFFFF"
            />
            <Typography variant="label" style={{ color: '#FFFFFF' }}>
              {selectedAudioAyah === currentAyah.numberInSurah && audio.isPlaying ? t('quran.pauseAyah') : t('quran.playAyah')}
            </Typography>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.controlButton, styles.secondaryControl, { borderColor: colors.primary, backgroundColor: colors.card }]}
            onPress={() => { void goToNextAyah(); }}
          >
            <Typography variant="label" style={{ color: colors.primary }}>
              {t('quran.nextAyah')}
            </Typography>
            <Icon name="chevron-right" size="sm" color={colors.primary} />
          </TouchableOpacity>
        </View>

        <Card variant="default" padding="md" style={styles.journeyCard}>
          <Typography variant="label">{t('quran.lastRead')}</Typography>
          <Typography variant="bodySmall" color="muted">
            {SURAH_META[surahNumber - 1]?.name || `${t('quran.surah')} ${surahNumber}`} • {t('quran.ayah')} {currentAyah.numberInSurah}
          </Typography>
          <Typography variant="bodySmall" color="muted">
            {t('quran.complete', { percentage: Math.round(progress) })}
          </Typography>
        </Card>
      </ScrollView>

      {selectedAudioAyah !== null ? (
        <View style={[styles.audioBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <View style={styles.audioInfo}>
            <Typography variant="label">
              {t('quran.ayah')} {selectedAudioAyah}
            </Typography>
            <Typography variant="caption" color="muted">
              {audio.isLoading
                ? t('common.loading')
                : RECITERS.find((reciter) => reciter.id === settings.selectedReciter)?.name || 'Reciter'}
            </Typography>
          </View>

          <View style={styles.audioControls}>
            <TouchableOpacity
              disabled={audio.isLoading}
              onPress={() => { void goToAyah(Math.max(1, selectedAudioAyah - 1)); }}
            >
              <Icon name="skip-back" size="md" color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity
              disabled={audio.isLoading}
              onPress={() => { void handlePrimaryAudioPress(); }}
              style={[styles.audioPlayButton, { backgroundColor: colors.primary }]}
            >
              <Icon
                name={audio.isLoading ? 'clock' : audio.isPlaying ? 'pause' : 'play'}
                size="md"
                color="#FFFFFF"
              />
            </TouchableOpacity>
            <TouchableOpacity
              disabled={audio.isLoading}
              onPress={() => { void goToAyah(Math.min(ayahs.length, selectedAudioAyah + 1)); }}
            >
              <Icon name="skip-forward" size="md" color={colors.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => { void handleAudioClose(); }}>
            <Icon name="x" size="md" color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      ) : null}

      <BottomSheet
        visible={showAyahDetails}
        onClose={() => setShowAyahDetails(false)}
        title={`${t('quran.ayah')} ${currentAyah.numberInSurah}`}
      >
        <View style={styles.sheetContent}>
          <Typography variant="label">{t('quran.locationInQuran')}</Typography>
          <Typography variant="bodySmall" color="muted" style={styles.sheetText}>
            {t('quran.surah')} {surah?.englishName} • {t('quran.juz')} {currentAyah.juz} • {t('quran.page')} {currentAyah.page} • {t('quran.hizbQuarter')} {currentAyah.hizbQuarter}
          </Typography>

          <Typography variant="label">{t('quran.translation')}</Typography>
          <Typography variant="bodySmall" color="muted" style={styles.sheetText}>
            {currentAyah.translation || t('quran.translationUnavailable')}
          </Typography>

          {currentAyah.transliteration ? (
            <>
              <Typography variant="label">{t('quran.transliteration')}</Typography>
              <Typography variant="bodySmall" color="muted" style={styles.sheetText}>
                {currentAyah.transliteration}
              </Typography>
            </>
          ) : null}

          <Typography variant="label">{t('quran.ayahActions')}</Typography>
          <View style={styles.sheetActions}>
            <Button variant="outline" icon="bookmark" onPress={toggleBookmark}>
              {isBookmarked(surahNumber, currentAyah.numberInSurah) ? t('quran.bookmark.remove') : t('quran.bookmark.add')}
            </Button>
            <Button variant="ghost" icon="settings" onPress={() => {
              setShowAyahDetails(false);
              setShowSettings(true);
            }}>
              {t('quran.settings.title')}
            </Button>
          </View>

          <Typography variant="caption" color="muted" style={styles.sheetHint}>
            This details modal is ready for richer ayah editions. AlQuran.cloud supports fetching one ayah in multiple editions, which is a good path for tafsir-style expansion.
          </Typography>
        </View>
      </BottomSheet>

      <BottomSheet
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        title={t('quran.readerSettings')}
      >
        <View style={styles.sheetContent}>
          <View style={styles.settingRow}>
            <Typography variant="label">{t('quran.arabicFontSize')}</Typography>
            <View style={styles.fontControls}>
              <TouchableOpacity
                onPress={() => updateSettings({ arabicFontSize: Math.max(20, settings.arabicFontSize - 2) })}
                style={[styles.iconButton, { backgroundColor: colors.backgroundSecondary }]}
              >
                <Icon name="minus" size="sm" color={colors.text} />
              </TouchableOpacity>
              <Typography variant="h4">{settings.arabicFontSize}</Typography>
              <TouchableOpacity
                onPress={() => updateSettings({ arabicFontSize: Math.min(48, settings.arabicFontSize + 2) })}
                style={[styles.iconButton, { backgroundColor: colors.backgroundSecondary }]}
              >
                <Icon name="plus" size="sm" color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingRow}>
            <Typography variant="label">{t('quran.showTranslation')}</Typography>
            <Button
              variant={settings.showTranslation ? 'primary' : 'outline'}
              size="sm"
              onPress={() => updateSettings({ showTranslation: !settings.showTranslation })}
            >
              {settings.showTranslation ? t('common.done') : t('common.cancel')}
            </Button>
          </View>

          <View style={styles.settingRow}>
            <Typography variant="label">{t('quran.showTransliteration')}</Typography>
            <Button
              variant={settings.showTransliteration ? 'primary' : 'outline'}
              size="sm"
              onPress={() => updateSettings({ showTransliteration: !settings.showTransliteration })}
            >
              {settings.showTransliteration ? t('common.done') : t('common.cancel')}
            </Button>
          </View>

          <Typography variant="label" style={styles.settingLabel}>
            {t('quran.reciter')}
          </Typography>
          {RECITERS.map((reciter) => (
            <TouchableOpacity
              key={reciter.id}
              onPress={() => updateSettings({ selectedReciter: reciter.id })}
              style={[
                styles.reciterChip,
                {
                  backgroundColor:
                    settings.selectedReciter === reciter.id ? colors.primary : colors.backgroundSecondary,
                },
              ]}
            >
              <Typography
                variant="bodySmall"
                style={{ color: settings.selectedReciter === reciter.id ? '#FFFFFF' : colors.text }}
              >
                {reciter.name}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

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
  body: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120,
    gap: 16,
  },
  focusCard: {
    minHeight: 420,
  },
  focusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  ayahBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaLabel: {
    marginBottom: 12,
  },
  arabicBlock: {
    justifyContent: 'center',
    minHeight: 160,
    marginBottom: 16,
  },
  transliteration: {
    fontStyle: 'italic',
    marginBottom: 10,
    lineHeight: 24,
  },
  translation: {
    lineHeight: 24,
  },
  primaryActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  controlButton: {
    minHeight: 56,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  secondaryControl: {
    flex: 1,
    borderWidth: 1.5,
  },
  primaryControl: {
    flex: 1.2,
  },
  journeyCard: {
    gap: 4,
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
  audioPlayButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetContent: {
    paddingBottom: 24,
    gap: 12,
  },
  sheetText: {
    lineHeight: 22,
  },
  sheetActions: {
    gap: 12,
  },
  sheetHint: {
    marginTop: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  fontControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    marginTop: 8,
  },
  reciterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
});
