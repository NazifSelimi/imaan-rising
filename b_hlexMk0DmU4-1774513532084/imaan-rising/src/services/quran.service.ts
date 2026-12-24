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

import { quranApi, backendApi, extractData, handleApiError } from './api-client';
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
  translationId: string
): Promise<SurahData> => {
  try {
    // TODO: Switch to Laravel backend when ready - combine in single request
    // const response = await backendApi.get(`/quran/surah/${surahNumber}`, {
    //   params: { translation: translationId }
    // });
    
    // Fetch Arabic and translation in parallel
    const [arabicResponse, translationResponse] = await Promise.all([
      quranApi.get<AlQuranSurahResponse>(`/surah/${surahNumber}`),
      quranApi.get<AlQuranSurahResponse>(`/surah/${surahNumber}/${translationId}`),
    ]);
    
    const arabicData = arabicResponse.data.data;
    const translationData = translationResponse.data.data;
    
    return {
      number: arabicData.number,
      name: arabicData.name,
      englishName: arabicData.englishName,
      englishNameTranslation: arabicData.englishNameTranslation,
      numberOfAyahs: arabicData.numberOfAyahs,
      revelationType: arabicData.revelationType as 'Meccan' | 'Medinan',
      ayahs: arabicData.ayahs.map((ayah, index) => ({
        number: ayah.numberInSurah,
        numberInQuran: ayah.number,
        text: ayah.text,
        translation: translationData.ayahs[index]?.text,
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
    console.error(`[QuranService] Failed to fetch surah ${surahNumber} with translation:`, error);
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
  reciterId: string = 'ar.alafasy'
): Promise<string> => {
  try {
    // TODO: Switch to Laravel backend when ready
    // Could serve audio from your own CDN for reliability
    
    const response = await quranApi.get<{
      data: { audio: string };
    }>(`/ayah/${surahNumber}:${ayahNumber}/${reciterId}`);
    
    return response.data.data.audio;
  } catch (error) {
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
    // TODO: Fetch from Laravel backend
    // Your backend can curate and filter the best translations
    
    const response = await quranApi.get<{
      data: Array<{
        identifier: string;
        language: string;
        name: string;
        englishName: string;
        type: string;
      }>;
    }>('/edition/type/translation');
    
    return response.data.data.map((edition) => ({
      identifier: edition.identifier,
      language: edition.language as any,
      name: edition.name,
      englishName: edition.englishName,
      type: edition.type as 'translation' | 'transliteration',
    }));
  } catch (error) {
    console.error(`[QuranService] Failed to fetch translations:`, error);
    throw new Error(handleApiError(error));
  }
};
