import type { SupportedLanguage } from '@/src/types';

export interface QuranTexts {
  arabic: string[];
  transliteration: string[];
  translation: string[];
  notes: Record<string, string>;
}

const LOADERS: Record<SupportedLanguage, () => Promise<{ default: unknown }>> = {
  en: () => import('../data/quran/en.json'),
  sq: () => import('../data/quran/sq.json'),
  mk: () => import('../data/quran/mk.json'),
  tr: () => import('../data/quran/tr.json'),
  de: () => import('../data/quran/de.json'),
  bs: () => import('../data/quran/bs.json'),
};
const loaded: Partial<Record<SupportedLanguage, Promise<QuranTexts>>> = {};

/** Everything ships with the app. Index 0 is 1:1, index 6235 is 114:6. */
export const loadQuranTexts = (language: SupportedLanguage): Promise<QuranTexts> => {
  loaded[language] ??= Promise.all([
    import('../data/quran/ar.json'),
    import('../data/quran/translit.json'),
    LOADERS[language](),
    import('../data/quran/notes.json'),
  ])
    .then(([arabic, transliteration, translation, notes]) => ({
      arabic: arabic.default as string[],
      transliteration: transliteration.default as string[],
      translation: translation.default as string[],
      notes: ((notes.default as Record<string, Record<string, string>>)[language] ?? {}),
    }))
    .catch((error) => {
      delete loaded[language];
      throw error;
    });
  return loaded[language]!;
};
