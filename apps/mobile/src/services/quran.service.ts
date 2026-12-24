/**
 * ImaanRising - Quran API Service
 * 
 * Handles all Quran-related API calls including:
 * - Fetching Surahs and Ayahs
 * - Translations and transliterations
 * - Audio recitations
 * 
 * Current Implementation: AlQuran.cloud API (https://alquran.cloud/api)
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 
 * 1. Create Laravel API endpoints to mirror these functions:
 * 
 *    Route::prefix('quran')->group(function () {
 *      Route::get('/surahs', [QuranController::class, 'getAllSurahs']);
 *      Route::get('/surah/{number}', [QuranController::class, 'getSurah']);
 *      Route::get('/surah/{number}/ayah/{ayah}', [QuranController::class, 'getAyah']);
 *      Route::get('/juz/{number}', [QuranController::class, 'getJuz']);
 *      Route::get('/page/{number}', [QuranController::class, 'getPage']);
 *      Route::get('/search', [QuranController::class, 'search']);
 *    });
 * 
 * 2. Benefits of proxying through Laravel:
 *    - Cache responses in Redis for faster subsequent requests
 *    - Combine Arabic + translation in single request
 *    - Add user progress tracking
 *    - Enable offline download preparation
 *    - Add rate limiting and analytics
 * 
 * 3. Example Laravel Controller method:
 * 
 *    public function getSurah(Request $request, int $number)
 *    {
 *      $translation = $request->get('translation', 'en.sahih');
 *      
 *      return Cache::remember("surah_{$number}_{$translation}", 86400, function () use ($number, $translation) {
 *        $arabic = Http::get("https://api.alquran.cloud/v1/surah/{$number}");
 *        $translated = Http::get("https://api.alquran.cloud/v1/surah/{$number}/{$translation}");
 *        
 *        return [
 *          'surah' => $arabic->json()['data'],
 *          'translation' => $translated->json()['data'],
 *        ];
 *      });
 *    }
 */

import { quranApi, backendApi, handleApiError } from './api-client';
import type { Surah, SurahData, Ayah, QuranTranslation } from '@/src/types';
import { QURAN_STATS } from '@/src/constants';

/**
 * Response types from AlQuran.cloud API
 */
interface AlQuranSurahResponse {
  code: number;
  status: string;
  data: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;
    ayahs: Array<{
      number: number;
      text: string;
      numberInSurah: number;
      juz: number;
      manzil: number;
      page: number;
      ruku: number;
      hizbQuarter: number;
      sajda: boolean | { id: number; recommended: boolean; obligatory: boolean };
    }>;
  };
}

interface AlQuranListResponse {
  code: number;
  status: string;
  data: Array<{
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;
  }>;
}

interface BackendQuranAyah {
  number: number;
  number_in_surah: number;
  juz: number;
  page: number;
  hizb_quarter: number;
  text: string;
  translation?: string | null;
  transliteration?: string | null;
}

interface BackendQuranSurahResponse {
  data: {
    surah: {
      number: number;
      name: string;
      english_name: string;
      english_name_translation: string;
      revelation_type: string;
      ayah_count: number;
    };
    ayahs: BackendQuranAyah[];
  };
  meta: {
    requested_locale: string;
    effective_locale: string;
    used_fallback: boolean;
    translation_edition: string;
    transliteration_edition?: string | null;
  };
}

const mapBackendAyah = (ayah: BackendQuranAyah): Ayah => ({
  number: ayah.number_in_surah,
  numberInSurah: ayah.number_in_surah,
  numberInQuran: ayah.number,
  text: ayah.text,
  translation: ayah.translation ?? undefined,
  transliteration: ayah.transliteration ?? undefined,
  juz: ayah.juz,
  manzil: 0,
  page: ayah.page,
  hizbQuarter: ayah.hizb_quarter,
  sajdah: false,
});

const mapBackendSurahResponse = (payload: BackendQuranSurahResponse): SurahData => ({
  number: payload.data.surah.number,
  name: payload.data.surah.name,
  englishName: payload.data.surah.english_name,
  englishNameTranslation: payload.data.surah.english_name_translation,
  numberOfAyahs: payload.data.surah.ayah_count,
  revelationType: payload.data.surah.revelation_type as 'Meccan' | 'Medinan',
  ayahs: payload.data.ayahs.map(mapBackendAyah),
});

const editionToLocale = (translationId: string): string => translationId.split('.')[0] || 'en';

/**
 * Fetch list of all 114 Surahs
 * 
 * @returns Promise<Surah[]> - Array of all Surahs with metadata
 * 
 * Laravel Endpoint: GET /api/quran/surahs
 */
export const getAllSurahs = async (): Promise<Surah[]> => {
  try {
    // TODO: Switch to Laravel backend when ready
    // const response = await backendApi.get('/quran/surahs');
    
    const response = await quranApi.get<AlQuranListResponse>('/surah');
    
    return response.data.data.map((surah) => ({
      number: surah.number,
      name: surah.name,
      englishName: surah.englishName,
      englishNameTranslation: surah.englishNameTranslation,
      numberOfAyahs: surah.numberOfAyahs,
      revelationType: surah.revelationType as 'Meccan' | 'Medinan',
    }));
  } catch (error) {
    console.error('[QuranService] Failed to fetch surahs:', error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Fetch a single Surah with Arabic text
 * 
 * @param surahNumber - Surah number (1-114)
 * @returns Promise<SurahData> - Complete Surah data with Ayahs
 * 
 * Laravel Endpoint: GET /api/quran/surah/{number}
 */
export const getSurah = async (surahNumber: number): Promise<SurahData> => {
  try {
    // Validate surah number
    if (surahNumber < 1 || surahNumber > QURAN_STATS.TOTAL_SURAHS) {
      throw new Error(`Invalid surah number: ${surahNumber}`);
    }
    
    // TODO: Switch to Laravel backend when ready
    // const response = await backendApi.get(`/quran/surah/${surahNumber}`);
    
    const response = await quranApi.get<AlQuranSurahResponse>(`/surah/${surahNumber}`);
    const data = response.data.data;
    
    return {
      number: data.number,
      name: data.name,
      englishName: data.englishName,
      englishNameTranslation: data.englishNameTranslation,
      numberOfAyahs: data.numberOfAyahs,
      revelationType: data.revelationType as 'Meccan' | 'Medinan',
      ayahs: data.ayahs.map((ayah) => ({
        number: ayah.numberInSurah,
        numberInSurah: ayah.numberInSurah,
        numberInQuran: ayah.number,
        text: ayah.text,
        juz: ayah.juz,
        manzil: ayah.manzil,
        page: ayah.page,
        hizbQuarter: ayah.hizbQuarter,
        sajdah: typeof ayah.sajda === 'boolean' 
          ? ayah.sajda 
          : ayah.sajda?.obligatory 
            ? 'obligatory' 
            : 'recommended',
      })),
    };
  } catch (error) {
    console.error(`[QuranService] Failed to fetch surah ${surahNumber}:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Fetch a Surah with translation
 * 
 * @param surahNumber - Surah number (1-114)
 * @param translationId - Translation identifier (e.g., 'en.sahih', 'tr.diyanet')
 * @returns Promise<SurahData> - Surah with translated text
 * 
 * Laravel Endpoint: GET /api/quran/surah/{number}?translation={id}
 */
export const getSurahWithTranslation = async (
  surahNumber: number,
  translationId: string,
  withTransliteration: boolean = false
): Promise<SurahData> => {
  try {
    const locale = editionToLocale(translationId);
    const response = await backendApi.get<BackendQuranSurahResponse>(`/quran/surahs/${surahNumber}`, {
      params: {
        locale,
        with_transliteration: withTransliteration ? 1 : 0,
      },
    });

    return mapBackendSurahResponse(response.data);
  } catch (error) {
    console.error(`[QuranService] Failed to fetch surah ${surahNumber} with translation:`, error);
    throw new Error(handleApiError(error));
  }
};

export const getAyah = async (
  surahNumber: number,
  ayahNumber: number,
  translationId?: string
): Promise<Ayah> => {
  try {
    const edition = translationId ? `/${translationId}` : "";
    const response = await quranApi.get<{
      data: {
        number: number;
        numberInSurah: number;
        text: string;
        juz: number;
        manzil: number;
        page: number;
        hizbQuarter: number;
        sajda: boolean | { obligatory: boolean };
      };
    }>(`/ayah/${surahNumber}:${ayahNumber}${edition}`);

    const ayah = response.data.data;

    return {
      number: ayah.numberInSurah,
      numberInSurah: ayah.numberInSurah,
      numberInQuran: ayah.number,
      text: ayah.text,
      juz: ayah.juz,
      manzil: ayah.manzil,
      page: ayah.page,
      hizbQuarter: ayah.hizbQuarter,
      sajdah:
        typeof ayah.sajda === "boolean"
          ? ayah.sajda
          : ayah.sajda?.obligatory
            ? "obligatory"
            : "recommended",
    };
  } catch (error) {
    console.error(`[QuranService] Failed to fetch ayah ${surahNumber}:${ayahNumber}:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Fetch audio URL for a specific Ayah
 * 
 * @param surahNumber - Surah number
 * @param ayahNumber - Ayah number within the Surah
 * @param reciterId - Reciter identifier
 * @returns Promise<string> - Audio URL
 * 
 * Laravel Endpoint: GET /api/quran/audio/{surah}/{ayah}?reciter={id}
 */
export const getAyahAudio = async (
  surahNumber: number,
  ayahNumber: number,
  reciterId: string = 'ar.alafasy',
  ayahNumberInQuran?: number
): Promise<string> => {
  const normalizeAudioUrl = (value?: string | null): string | null => {
    const audioUrl = value?.trim();

    if (!audioUrl) {
      return null;
    }

    if (audioUrl.startsWith('//')) {
      return `https:${audioUrl}`;
    }

    if (audioUrl.startsWith('http://')) {
      return audioUrl.replace('http://', 'https://');
    }

    return audioUrl;
  };

  const fetchAudioUrlForEdition = async (editionId: string): Promise<string | null> => {
    const response = await quranApi.get<{
      data: {
        audio?: string;
        audioSecondary?: string[];
      };
    }>(`/ayah/${surahNumber}:${ayahNumber}/${editionId}`);

    return (
      normalizeAudioUrl(response.data.data.audio) ??
      normalizeAudioUrl(response.data.data.audioSecondary?.[0])
    );
  };

  try {
    // TODO: Switch to Laravel backend when ready
    // Could serve audio from your own CDN for reliability
    const requestedAudioUrl = await fetchAudioUrlForEdition(reciterId);
    if (requestedAudioUrl) {
      return requestedAudioUrl;
    }

    if (reciterId !== 'ar.alafasy') {
      const fallbackAudioUrl = await fetchAudioUrlForEdition('ar.alafasy');
      if (fallbackAudioUrl) {
        return fallbackAudioUrl;
      }
    }

    const generatedFallback = getAyahAudioUrl(
      surahNumber,
      ayahNumber,
      'ar.alafasy',
      ayahNumberInQuran
    );

    if (generatedFallback) {
      return generatedFallback;
    }

    throw new Error(`Audio URL missing for reciter ${reciterId}`);
  } catch (error) {
    const generatedFallback = getAyahAudioUrl(
      surahNumber,
      ayahNumber,
      'ar.alafasy',
      ayahNumberInQuran
    );

    if (generatedFallback) {
      return generatedFallback;
    }

    console.error(`[QuranService] Failed to fetch audio:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Fetch complete audio URLs for a Surah
 * 
 * @param surahNumber - Surah number
 * @param reciterId - Reciter identifier
 * @returns Promise<string[]> - Array of audio URLs for each Ayah
 * 
 * Laravel Endpoint: GET /api/quran/surah/{number}/audio?reciter={id}
 */
export const getSurahAudio = async (
  surahNumber: number,
  reciterId: string = 'ar.alafasy'
): Promise<string[]> => {
  try {
    // TODO: Switch to Laravel backend
    // Your backend can return pre-compiled audio URLs
    
    const response = await quranApi.get<AlQuranSurahResponse>(
      `/surah/${surahNumber}/${reciterId}`
    );
    
    return response.data.data.ayahs.map((ayah: any) => ayah.audio);
  } catch (error) {
    console.error(`[QuranService] Failed to fetch surah audio:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Fetch a specific Juz (section)
 * 
 * @param juzNumber - Juz number (1-30)
 * @returns Promise<Ayah[]> - All Ayahs in the Juz
 * 
 * Laravel Endpoint: GET /api/quran/juz/{number}
 */
export const getJuz = async (juzNumber: number): Promise<Ayah[]> => {
  try {
    if (juzNumber < 1 || juzNumber > 30) {
      throw new Error(`Invalid juz number: ${juzNumber}`);
    }
    
    const response = await quranApi.get<{
      data: { ayahs: any[] };
    }>(`/juz/${juzNumber}`);
    
    return response.data.data.ayahs.map((ayah: any) => ({
      number: ayah.numberInSurah,
      numberInQuran: ayah.number,
      text: ayah.text,
      juz: ayah.juz,
      manzil: ayah.manzil,
      page: ayah.page,
      hizbQuarter: ayah.hizbQuarter,
      sajdah: ayah.sajda,
    }));
  } catch (error) {
    console.error(`[QuranService] Failed to fetch juz ${juzNumber}:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Fetch a specific page from the Mushaf
 * 
 * @param pageNumber - Page number (1-604)
 * @returns Promise<Ayah[]> - All Ayahs on the page
 * 
 * Laravel Endpoint: GET /api/quran/page/{number}
 */
export const getPage = async (pageNumber: number): Promise<Ayah[]> => {
  try {
    if (pageNumber < 1 || pageNumber > QURAN_STATS.TOTAL_PAGES) {
      throw new Error(`Invalid page number: ${pageNumber}`);
    }
    
    const response = await quranApi.get<{
      data: { ayahs: any[] };
    }>(`/page/${pageNumber}`);
    
    return response.data.data.ayahs.map((ayah: any) => ({
      number: ayah.numberInSurah,
      numberInQuran: ayah.number,
      text: ayah.text,
      juz: ayah.juz,
      manzil: ayah.manzil,
      page: ayah.page,
      hizbQuarter: ayah.hizbQuarter,
      sajdah: ayah.sajda,
    }));
  } catch (error) {
    console.error(`[QuranService] Failed to fetch page ${pageNumber}:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Search the Quran
 * 
 * @param query - Search query
 * @param surahNumber - Optional: limit to specific Surah
 * @returns Promise<Ayah[]> - Matching Ayahs
 * 
 * Laravel Endpoint: GET /api/quran/search?q={query}&surah={number}
 */
export const searchQuran = async (
  query: string,
  surahNumber?: number
): Promise<Ayah[]> => {
  try {
    // TODO: Switch to Laravel backend for better search
    // Your backend can implement full-text search with:
    // - Stemming and fuzzy matching
    // - Multi-language search
    // - Search history and suggestions
    
    const endpoint = surahNumber 
      ? `/search/${encodeURIComponent(query)}/all/s${surahNumber}`
      : `/search/${encodeURIComponent(query)}/all/all`;
    
    const response = await quranApi.get<{
      data: { matches: any[] };
    }>(endpoint);
    
    return response.data.data.matches.map((match: any) => ({
      number: match.numberInSurah,
      numberInQuran: match.number,
      text: match.text,
      juz: match.juz,
      manzil: match.manzil,
      page: match.page,
      hizbQuarter: match.hizbQuarter,
      sajdah: match.sajda,
    }));
  } catch (error) {
    console.error(`[QuranService] Search failed:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Calculate hasanat (rewards) for reading
 * Based on hadith: 10 hasanat per letter
 * 
 * @param text - Arabic text read
 * @returns number - Estimated hasanat earned
 */
export const calculateHasanat = (text: string): number => {
  // Remove spaces, diacritics counting only actual letters
  const arabicLettersOnly = text.replace(/[\s\u064B-\u065F\u0670]/g, '');
  return arabicLettersOnly.length * 10;
};

/**
 * Get available translations
 * 
 * @returns Promise<QuranTranslation[]> - List of available translations
 * 
 * Laravel Endpoint: GET /api/quran/translations
 */
export const getAvailableTranslations = async (): Promise<QuranTranslation[]> => {
  try {
    const response = await backendApi.get<{
      data: Array<{
        locale: string;
        label: string;
        identifier: string;
        translation_edition: string | null;
        effective_locale: string;
        used_fallback: boolean;
      }>;
    }>('/quran/translations');
    
    return response.data.data
      .map((edition) => ({
        identifier: edition.identifier,
        language: edition.locale as any,
        name: edition.label,
        englishName: edition.used_fallback
          ? `${edition.label} (fallback: ${edition.effective_locale.toUpperCase()})`
          : edition.label,
        type: 'translation' as const,
      }));
  } catch (error) {
    console.error(`[QuranService] Failed to fetch translations:`, error);
    throw new Error(handleApiError(error));
  }
};

export const getAyahAudioUrl = (
  surahNumber: number,
  ayahNumber: number,
  reciterIdentifier: string,
  ayahNumberInQuran?: number
): string => {
  if (ayahNumberInQuran) {
    return `https://cdn.islamic.network/quran/audio/128/${reciterIdentifier}/${ayahNumberInQuran}.mp3`;
  }

  const paddedSurah = surahNumber.toString().padStart(3, '0');
  const paddedAyah = ayahNumber.toString().padStart(3, '0');
  const everyAyahReciters: Record<string, string> = {
    'ar.alafasy': 'Alafasy_128kbps',
    'ar.abdulbasit': 'Abdul_Basit_Murattal_64kbps',
    'ar.husary': 'Husary_128kbps',
    'ar.minshawi': 'Minshawy_Murattal_128kbps',
    'ar.sudais': 'Abdurrahmaan_As-Sudais_192kbps',
  };
  const reciter = everyAyahReciters[reciterIdentifier] || 'Alafasy_128kbps';

  return `https://everyayah.com/data/${reciter}/${paddedSurah}${paddedAyah}.mp3`;
};

export const QuranService = {
  getAllSurahs,
  getSurah,
  getSurahWithTranslation,
  getAyah,
  getAyahAudio,
  getJuz,
  getPage,
  searchQuran,
  calculateHasanat,
  getAvailableTranslations,
  getAyahAudioUrl,
  getTransliteration: async (surahNumber: number): Promise<string[]> => {
    const transliteration = await getSurahWithTranslation(surahNumber, 'en.sahih', true);
    return transliteration.ayahs.map((ayah) => ayah.transliteration ?? "");
  },
};
