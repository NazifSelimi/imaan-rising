/**
 * ImaanRising - Hadith API Service
 *
 * Frontend hadith requests now go through Laravel only.
 * No direct external hadith API calls should happen from the mobile app.
 */

import { backendApi, handleApiError } from './api-client';
import type {
  Hadith,
  HadithBook,
  HadithCollection,
  HadithCollectionSummary,
  SupportedLanguage,
} from '@/src/types';
import { HADITH_COLLECTIONS } from '@/src/constants';
import { useUserStore } from '@/src/stores/user.store';

type BackendHadithPayload = {
  id: number;
  collection: HadithCollection;
  bookNumber: number | null;
  bookName: string | null;
  hadithNumber: number | null;
  title?: string | null;
  title_ar?: string | null;
  arabic?: string | null;
  text: string;
  explanation?: string | null;
  explanation_ar?: string | null;
  benefits?: string | null;
  benefits_ar?: string | null;
  narrator?: string | null;
  grade?: string | null;
  grade_source?: string | null;
  reference: string;
  external_link?: string | null;
  verification_status?: string;
  used_fallback?: boolean;
  dataset_locale?: SupportedLanguage;
};

type BackendBooksResponse = {
  data: HadithBook[];
};

type BackendCollectionsResponse = {
  data: Array<{
    slug: HadithCollection;
    name: string;
    arabic_name: string;
    author: string;
    hadith_count: number;
    description: string;
    dataset_kind: 'canonical_collection' | 'curated_standalone';
    dataset_locale?: SupportedLanguage;
  }>;
};

type BackendHadithListResponse = {
  data: BackendHadithPayload[];
  meta?: {
    dataset?: {
      locale?: SupportedLanguage;
    };
  };
};

type BackendHadithItemResponse = {
  data: BackendHadithPayload;
  meta?: {
    dataset?: {
      locale?: SupportedLanguage;
    };
  };
};

const getPreferredLanguage = (): SupportedLanguage => useUserStore.getState().settings.language;

const normalizeGrade = (
  grade: string | null | undefined,
  language: SupportedLanguage
): string | undefined => {
  if (!grade) {
    return undefined;
  }

  const normalized = grade.trim().toLowerCase();

  const labels = {
    sahih: {
      en: 'Sahih',
      sq: 'Sahih',
      mk: 'Сахих',
      tr: 'Sahih',
      de: 'Sahih',
      bs: 'Sahih',
    },
    hasan: {
      en: 'Hasan',
      sq: 'Hasen',
      mk: 'Хасен',
      tr: 'Hasen',
      de: 'Hasan',
      bs: 'Hasen',
    },
    daif: {
      en: 'Daif',
      sq: 'Daif',
      mk: 'Даиф',
      tr: 'Zayif',
      de: 'Daif',
      bs: 'Daif',
    },
  } as const;

  if (
    normalized.includes('صحيح') ||
    normalized.includes('[muttefekun alejh]') ||
    normalized.includes('sahih')
  ) {
    return labels.sahih[language];
  }

  if (normalized.includes('حسن') || normalized.includes('hasan')) {
    return labels.hasan[language];
  }

  if (
    normalized.includes('ضعيف') ||
    normalized.includes('daif') ||
    normalized.includes('zayif')
  ) {
    return labels.daif[language];
  }

  return grade;
};

const mapBackendHadith = (hadith: BackendHadithPayload, locale?: SupportedLanguage): Hadith => ({
  id: hadith.id,
  collection: hadith.collection,
  bookNumber: hadith.bookNumber ?? 0,
  bookName: hadith.bookName ?? (hadith.collection === 'encyclopedia' ? 'Curated Hadith' : 'Hadith'),
  hadithNumber: hadith.hadithNumber ?? hadith.id,
  arabic: hadith.arabic ?? '',
  text: hadith.text,
  title: hadith.title ?? undefined,
  titleArabic: hadith.title_ar ?? undefined,
  explanation: hadith.explanation ?? undefined,
  explanationArabic: hadith.explanation_ar ?? undefined,
  benefits: hadith.benefits ?? undefined,
  benefitsArabic: hadith.benefits_ar ?? undefined,
  narrator: hadith.narrator ?? undefined,
  grade: normalizeGrade(
    hadith.grade ?? 'Sahih',
    locale ?? hadith.dataset_locale ?? getPreferredLanguage()
  ) ?? 'Sahih',
  reference: hadith.reference,
  externalLink: hadith.external_link ?? undefined,
  datasetLocale: locale ?? hadith.dataset_locale,
});

const mapCollectionSummary = (
  collection: BackendCollectionsResponse['data'][number]
): HadithCollectionSummary => ({
  slug: collection.slug,
  name: collection.name,
  arabicName: collection.arabic_name,
  author: collection.author,
  hadithCount: collection.hadith_count,
  description: collection.description,
  datasetKind: collection.dataset_kind,
  datasetLocale: collection.dataset_locale,
});

export const getCollections = async (): Promise<HadithCollectionSummary[]> => {
  try {
    const response = await backendApi.get<BackendCollectionsResponse>('/hadith/collections', {
      params: { locale: getPreferredLanguage() },
    });

    return response.data.data.map(mapCollectionSummary);
  } catch (error) {
    console.error('[HadithService] Failed to fetch collections:', error);
    throw new Error(handleApiError(error));
  }
};

export const getBooks = async (collection: HadithCollection): Promise<HadithBook[]> => {
  try {
    const response = await backendApi.get<BackendBooksResponse>(`/hadith/${collection}/books`, {
      params: { locale: getPreferredLanguage() },
    });

    return response.data.data;
  } catch (error) {
    console.error(`[HadithService] Failed to fetch books for ${collection}:`, error);
    throw new Error(handleApiError(error));
  }
};

export const getHadithsByBook = async (
  collection: HadithCollection,
  bookNumber: number,
  language?: string
): Promise<Hadith[]> => {
  try {
    const response = await backendApi.get<BackendHadithListResponse>(`/hadith/${collection}/book/${bookNumber}`, {
      params: { locale: language ?? getPreferredLanguage() },
    });

    return response.data.data.map((hadith) =>
      mapBackendHadith(hadith, response.data.meta?.dataset?.locale)
    );
  } catch (error) {
    console.error(`[HadithService] Failed to fetch hadiths:`, error);
    throw new Error(handleApiError(error));
  }
};

export const getHadith = async (
  collection: HadithCollection,
  hadithNumber: number,
  language?: string
): Promise<Hadith> => {
  try {
    const path = collection === 'encyclopedia'
      ? `/hadith/curated/${hadithNumber}`
      : `/hadith/${collection}/${hadithNumber}`;

    const response = await backendApi.get<BackendHadithItemResponse>(path, {
      params: { locale: language ?? getPreferredLanguage() },
    });

    return mapBackendHadith(response.data.data, response.data.meta?.dataset?.locale);
  } catch (error) {
    console.error(`[HadithService] Failed to fetch hadith ${hadithNumber}:`, error);
    throw new Error(handleApiError(error));
  }
};

export const getRandomHadith = async (
  collection?: HadithCollection
): Promise<Hadith> => {
  try {
    const response = await backendApi.get<BackendHadithItemResponse>('/hadith/random', {
      params: {
        locale: getPreferredLanguage(),
        collection,
      },
    });

    return mapBackendHadith(response.data.data, response.data.meta?.dataset?.locale);
  } catch (error) {
    console.error('[HadithService] Failed to fetch random hadith:', error);
    throw new Error(handleApiError(error));
  }
};

export const getDailyHadith = async (): Promise<Hadith> => {
  try {
    const response = await backendApi.get<BackendHadithItemResponse>('/hadith/daily', {
      params: { locale: getPreferredLanguage() },
    });

    return mapBackendHadith(response.data.data, response.data.meta?.dataset?.locale);
  } catch (error) {
    console.error('[HadithService] Failed to fetch daily hadith:', error);
    throw new Error(handleApiError(error));
  }
};

export const searchHadiths = async (
  query: string,
  collection?: HadithCollection,
  limit: number = 20
): Promise<Hadith[]> => {
  try {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      return [];
    }

    const response = await backendApi.get<BackendHadithListResponse>('/hadith/search', {
      params: {
        q: normalizedQuery,
        locale: getPreferredLanguage(),
        collection,
        limit,
      },
    });

    return response.data.data.map((hadith) =>
      mapBackendHadith(hadith, response.data.meta?.dataset?.locale)
    );
  } catch (error) {
    console.error('[HadithService] Search failed:', error);
    throw new Error(handleApiError(error));
  }
};

export const formatHadithReference = (hadith: Hadith): string => {
  const collectionName = HADITH_COLLECTIONS[hadith.collection]?.name || 'Hadith';
  return `${collectionName} ${hadith.hadithNumber}`;
};

export const getNarratorChain = (hadith: Hadith): string =>
  hadith.narrator || 'Narrator information not available';
