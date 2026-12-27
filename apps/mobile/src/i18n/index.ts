/**
 * Six complete languages. There is no fallback text on purpose: tests/i18n.test.ts fails when a key
 * is missing or untranslated in any of them.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import type { SupportedLanguage } from '@/src/types';

import en from './locales/en.json';
import sq from './locales/sq.json';
import mk from './locales/mk.json';
import tr from './locales/tr.json';
import de from './locales/de.json';
import bs from './locales/bs.json';

const resources = {
  en: { translation: en },
  sq: { translation: sq },
  mk: { translation: mk },
  tr: { translation: tr },
  de: { translation: de },
  bs: { translation: bs },
};

export const deviceLanguage = (): SupportedLanguage => {
  for (const { languageCode } of Localization.getLocales()) {
    if (languageCode && languageCode in resources) return languageCode as SupportedLanguage;
    // Phones set to Croatian or Serbian read Bosnian more easily than English.
    if (languageCode === 'hr' || languageCode === 'sr') return 'bs';
  }
  return 'en';
};

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: deviceLanguage(),
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
}

export const changeLanguage = async (language: string): Promise<void> => {
  await i18n.changeLanguage(language);
};

export default i18n;
