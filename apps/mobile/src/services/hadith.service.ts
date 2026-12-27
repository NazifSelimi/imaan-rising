/** Hadiths come only from our own API, which serves sahih entries and nothing else. */
import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { Hadith, HadithBook, HadithCollection, SupportedLanguage } from '@/src/types';

const apiUrl = () => {
  if (__DEV__) {
    // The API runs on the same computer that serves the app.
    const host = Platform.OS === 'web' ? window.location.hostname : Constants.expoConfig?.hostUri?.split(':')[0];
    if (host) return `http://${host}:8000/api`;
  }
  // On the website the API sits on the same address, so no cross-site rules are involved.
  return process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === 'web' ? '/api' : 'https://imaanrising.cloud/api');
};
const api = axios.create({ baseURL: apiUrl(), timeout: 15000, headers: { Accept: 'application/json' } });

export interface CollectionSummary {
  slug: HadithCollection;
  count: number;
}
interface Payload {
  id: number;
  collection: HadithCollection;
  bookNumber: number | null;
  hadithNumber: number | null;
  title?: string | null;
  arabic?: string | null;
  text: string;
  explanation?: string | null;
  benefits?: string | null;
  narrator?: string | null;
  grade?: string | null;
  external_link?: string | null;
  dataset_locale?: SupportedLanguage;
}

const clean = (value?: string | null) => value?.trim() || undefined;
const toHadith = (item: Payload): Hadith => ({
  id: item.id,
  collection: item.collection,
  bookNumber: item.bookNumber ?? 0,
  hadithNumber: item.hadithNumber ?? item.id,
  arabic: item.arabic?.trim() ?? '',
  text: item.text.trim(),
  title: clean(item.title),
  explanation: clean(item.explanation),
  benefits: clean(item.benefits),
  narrator: clean(item.narrator),
  externalLink: clean(item.external_link),
});

const get = async <T>(path: string, params: Record<string, unknown>): Promise<T> =>
  (await api.get<{ data: T }>(path, { params })).data.data;

export const PAGE_SIZE = 40;

export const getCollections = async (locale: SupportedLanguage): Promise<CollectionSummary[]> =>
  (await get<{ slug: HadithCollection; hadith_count: number }[]>('/hadith/collections', { locale })).map((item) => ({
    slug: item.slug,
    count: item.hadith_count,
  }));

export const getBooks = (locale: SupportedLanguage, collection: HadithCollection) =>
  get<HadithBook[]>(`/hadith/${collection}/books`, { locale });

export const getBookPage = async (locale: SupportedLanguage, collection: HadithCollection, book: number, offset: number) =>
  (await get<Payload[]>(`/hadith/${collection}/book/${book}`, { locale, offset, limit: PAGE_SIZE })).map(toHadith);

/** The API falls back to English when a language has nothing; the app never shows that as a translation. */
const inLanguage = async (path: string, params: Record<string, unknown>, locale: SupportedLanguage) => {
  const { data } = await api.get<{ data: Payload; meta?: { dataset?: { locale?: string } } }>(path, { params: { ...params, locale } });
  const served = data.meta?.dataset?.locale ?? data.data.dataset_locale;
  if (served && served !== locale) throw new Error(`No hadith in ${locale}`);
  return toHadith(data.data);
};
export const getDailyHadith = (locale: SupportedLanguage, date: string) => inLanguage('/hadith/daily', { date }, locale);
export const getRandomHadith = (locale: SupportedLanguage) => inLanguage('/hadith/random', {}, locale);

export const searchHadiths = async (locale: SupportedLanguage, query: string, collection?: HadithCollection) =>
  (await get<Payload[]>('/hadith/search', { q: query, locale, collection, limit: 50 })).map(toHadith);
