/**
 * ImaanRising - Hadith API Service
 * 
 * Handles fetching authentic Hadith from Sahih Bukhari and Sahih Muslim.
 * IMPORTANT: We only include 100% authenticated (Sahih) hadith collections.
 * 
 * Current Implementation: fawazahmed0/hadith-api (https://github.com/fawazahmed0/hadith-api)
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 
 * 1. Create Laravel API endpoints:
 * 
 *    Route::prefix('hadith')->group(function () {
 *      Route::get('/collections', [HadithController::class, 'getCollections']);
 *      Route::get('/{collection}/books', [HadithController::class, 'getBooks']);
 *      Route::get('/{collection}/book/{book}', [HadithController::class, 'getHadithsByBook']);
 *      Route::get('/{collection}/{number}', [HadithController::class, 'getHadith']);
 *      Route::get('/random', [HadithController::class, 'getRandomHadith']);
 *      Route::get('/daily', [HadithController::class, 'getDailyHadith']);
 *      Route::get('/search', [HadithController::class, 'search']);
 *    });
 * 
 * 2. Benefits of Laravel backend:
 *    - Store hadiths in your database for faster access
 *    - Add multiple language translations
 *    - Implement full-text search
 *    - Track user favorites and reading history
 *    - Daily hadith feature with push notifications
 *    - Add custom hadith collections from trusted scholars
 * 
 * 3. Example Laravel migrations:
 * 
 *    // hadith_collections table
 *    Schema::create('hadith_collections', function (Blueprint $table) {
 *      $table->id();
 *      $table->string('slug'); // bukhari, muslim
 *      $table->string('name');
 *      $table->string('arabic_name');
 *      $table->string('author');
 *      $table->integer('hadith_count');
 *      $table->timestamps();
 *    });
 * 
 *    // hadiths table
 *    Schema::create('hadiths', function (Blueprint $table) {
 *      $table->id();
 *      $table->foreignId('collection_id');
 *      $table->integer('book_number');
 *      $table->integer('hadith_number');
 *      $table->text('arabic');
 *      $table->text('text_en');
 *      $table->text('text_sq')->nullable(); // Albanian
 *      $table->text('text_tr')->nullable(); // Turkish
 *      $table->text('text_de')->nullable(); // German
 *      $table->text('text_bs')->nullable(); // Bosnian
 *      $table->string('narrator')->nullable();
 *      $table->string('grade')->default('Sahih');
 *      $table->timestamps();
 *    });
 * 
 * 4. API response format (match this in your Laravel API Resource):
 * 
 *    HadithResource::make($hadith)->toArray() = [
 *      'id' => $hadith->id,
 *      'collection' => $hadith->collection->slug,
 *      'bookNumber' => $hadith->book_number,
 *      'hadithNumber' => $hadith->hadith_number,
 *      'arabic' => $hadith->arabic,
 *      'text' => $hadith->{"text_{$locale}"},
 *      'narrator' => $hadith->narrator,
 *      'grade' => $hadith->grade,
 *      'reference' => "{$hadith->collection->name} {$hadith->hadith_number}",
 *    ];
 */

import { hadithApi, handleApiError } from './api-client';
import type { Hadith, HadithBook, HadithCollection } from '@/src/types';
import { HADITH_COLLECTIONS } from '@/src/constants';

/**
 * API base paths for different collections
 * The hadith-api uses different paths for each collection
 */
const COLLECTION_PATHS: Record<HadithCollection, string> = {
  bukhari: 'bukhari',
  muslim: 'muslim',
};

/**
 * Get list of available hadith collections
 * Currently limited to Sahih Bukhari and Sahih Muslim
 * 
 * @returns HadithCollection[] - Array of collection info
 * 
 * Laravel Endpoint: GET /api/hadith/collections
 */
export const getCollections = (): typeof HADITH_COLLECTIONS => {
  // Currently returning static data
  // TODO: Fetch from Laravel backend when ready
  return HADITH_COLLECTIONS;
};

/**
 * Get list of books/chapters in a collection
 * 
 * @param collection - Collection identifier (bukhari or muslim)
 * @returns Promise<HadithBook[]> - Array of books in the collection
 * 
 * Laravel Endpoint: GET /api/hadith/{collection}/books
 */
export const getBooks = async (collection: HadithCollection): Promise<HadithBook[]> => {
  try {
    // TODO: Switch to Laravel backend when ready
    // const response = await backendApi.get(`/hadith/${collection}/books`);
    
    const response = await hadithApi.get<{
      [key: string]: {
        name: string;
        hadith_count: number;
      }[];
    }>(`/editions/eng-${collection}.json`);
    
    const data = response.data;
    const metadata = Object.values(data)[0];
    
    // The API returns chapters, map to our book structure
    return metadata.map((chapter, index) => ({
      number: index + 1,
      name: chapter.name,
      englishName: chapter.name,
      hadithCount: chapter.hadith_count,
    }));
  } catch (error) {
    console.error(`[HadithService] Failed to fetch books for ${collection}:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all hadiths in a specific book/chapter
 * 
 * @param collection - Collection identifier
 * @param bookNumber - Book number within collection
 * @param language - Language code (default: 'en')
 * @returns Promise<Hadith[]> - Array of hadiths in the book
 * 
 * Laravel Endpoint: GET /api/hadith/{collection}/book/{book}?lang={lang}
 */
export const getHadithsByBook = async (
  collection: HadithCollection,
  bookNumber: number,
  language: string = 'en'
): Promise<Hadith[]> => {
  try {
    // TODO: Switch to Laravel backend when ready
    // Your backend can return translations based on language param
    
    // Fetch full collection and filter
    // Note: In production, paginate this through your Laravel backend
    const response = await hadithApi.get<{
      hadiths: Array<{
        hadithnumber: number;
        arabicnumber: number;
        text: string;
        grades: Array<{ name: string; grade: string }>;
        reference: { book: number; hadith: string };
      }>;
    }>(`/editions/eng-${collection}.json`);
    
    const hadiths = response.data.hadiths.filter(
      (h) => h.reference.book === bookNumber
    );
    
    return hadiths.map((h) => ({
      id: h.hadithnumber,
      collection,
      bookNumber: h.reference.book,
      bookName: `Book ${h.reference.book}`,
      hadithNumber: h.hadithnumber,
      arabic: '', // Arabic not in this API, need separate call
      text: h.text,
      grade: h.grades[0]?.grade || 'Sahih',
      reference: `${HADITH_COLLECTIONS[collection].name} ${h.hadithnumber}`,
    }));
  } catch (error) {
    console.error(`[HadithService] Failed to fetch hadiths:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Get a single hadith by number
 * 
 * @param collection - Collection identifier
 * @param hadithNumber - Hadith number
 * @param language - Language code
 * @returns Promise<Hadith> - Single hadith
 * 
 * Laravel Endpoint: GET /api/hadith/{collection}/{number}?lang={lang}
 */
export const getHadith = async (
  collection: HadithCollection,
  hadithNumber: number,
  language: string = 'en'
): Promise<Hadith> => {
  try {
    // Fetch single hadith
    const response = await hadithApi.get<{
      hadiths: Array<{
        hadithnumber: number;
        text: string;
        grades: Array<{ name: string; grade: string }>;
        reference: { book: number; hadith: string };
      }>;
    }>(`/editions/eng-${collection}/${hadithNumber}.json`);
    
    const h = response.data.hadiths[0];
    
    if (!h) {
      throw new Error(`Hadith ${hadithNumber} not found in ${collection}`);
    }
    
    return {
      id: h.hadithnumber,
      collection,
      bookNumber: h.reference.book,
      bookName: `Book ${h.reference.book}`,
      hadithNumber: h.hadithnumber,
      arabic: '',
      text: h.text,
      grade: h.grades[0]?.grade || 'Sahih',
      reference: `${HADITH_COLLECTIONS[collection].name} ${h.hadithnumber}`,
    };
  } catch (error) {
    console.error(`[HadithService] Failed to fetch hadith ${hadithNumber}:`, error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Get a random hadith
 * Great for "Hadith of the Day" features
 * 
 * @param collection - Optional: limit to specific collection
 * @returns Promise<Hadith> - Random hadith
 * 
 * Laravel Endpoint: GET /api/hadith/random?collection={collection}
 */
export const getRandomHadith = async (
  collection?: HadithCollection
): Promise<Hadith> => {
  try {
    // TODO: This should be handled by Laravel for efficiency
    // Laravel can store a pre-computed list of "featured" hadiths
    
    const selectedCollection = collection || (Math.random() > 0.5 ? 'bukhari' : 'muslim');
    const maxHadith = selectedCollection === 'bukhari' ? 7563 : 7500;
    const randomNumber = Math.floor(Math.random() * maxHadith) + 1;
    
    return await getHadith(selectedCollection, randomNumber);
  } catch (error) {
    console.error('[HadithService] Failed to fetch random hadith:', error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Get daily hadith (same hadith for entire day)
 * Uses date-based seed for consistency
 * 
 * @returns Promise<Hadith> - Daily hadith
 * 
 * Laravel Endpoint: GET /api/hadith/daily
 * 
 * TODO: Laravel implementation suggestion:
 * - Store a curated list of ~365 hadiths
 * - Rotate based on day of year
 * - Cache heavily as it doesn't change within a day
 */
export const getDailyHadith = async (): Promise<Hadith> => {
  try {
    // Generate consistent number based on date
    const today = new Date();
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
    );
    
    // Use day of year to get consistent hadith
    // Alternate between collections
    const collection: HadithCollection = dayOfYear % 2 === 0 ? 'bukhari' : 'muslim';
    const maxHadith = collection === 'bukhari' ? 7563 : 7500;
    
    // Simple hash to get consistent number for the day
    const hadithNumber = (dayOfYear * 13 + today.getFullYear()) % maxHadith + 1;
    
    return await getHadith(collection, hadithNumber);
  } catch (error) {
    console.error('[HadithService] Failed to fetch daily hadith:', error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Search hadiths by keyword
 * 
 * @param query - Search query
 * @param collection - Optional: limit to specific collection
 * @param limit - Maximum results to return
 * @returns Promise<Hadith[]> - Matching hadiths
 * 
 * Laravel Endpoint: GET /api/hadith/search?q={query}&collection={collection}&limit={limit}
 * 
 * TODO: Laravel implementation:
 * - Use Laravel Scout with MeiliSearch for full-text search
 * - Support Arabic and translated text search
 * - Implement search suggestions
 */
export const searchHadiths = async (
  query: string,
  collection?: HadithCollection,
  limit: number = 20
): Promise<Hadith[]> => {
  try {
    // TODO: Implement through Laravel backend with proper full-text search
    // The current API doesn't support search well
    // This is a placeholder that will need Laravel backend
    
    console.warn('[HadithService] Search requires Laravel backend implementation');
    
    // For now, return empty array
    // Your Laravel backend should implement this with proper search
    return [];
  } catch (error) {
    console.error('[HadithService] Search failed:', error);
    throw new Error(handleApiError(error));
  }
};

/**
 * Format hadith reference for display
 * 
 * @param hadith - Hadith object
 * @returns string - Formatted reference string
 */
export const formatHadithReference = (hadith: Hadith): string => {
  const collectionName = HADITH_COLLECTIONS[hadith.collection].name;
  return `${collectionName} ${hadith.hadithNumber}`;
};

/**
 * Get narrator chain (sanad) - placeholder for future implementation
 * 
 * @param hadith - Hadith object
 * @returns string - Narrator information
 * 
 * TODO: This requires additional data that may need to be sourced separately
 */
export const getNarratorChain = (hadith: Hadith): string => {
  // Narrator chain parsing would need additional processing
  // For now, return what's available
  return hadith.narrator || 'Narrator information not available';
};
