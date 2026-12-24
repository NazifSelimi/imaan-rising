/**
 * ImaanRising - Internationalization (i18n) Configuration
 * 
 * Supports multiple languages for the Balkan/European Muslim community:
 * - English (en) - Default
 * - Albanian (sq) - Kosovo, Albania, Macedonia
 * - Macedonian (mk) - North Macedonia
 * - Turkish (tr) - Turkey
 * - German (de) - Germany, Switzerland, Austria
 * - Bosnian (bs) - Bosnia
 * 
 * Uses i18next with react-i18next for React Native integration.
 * 
 * TODO for Laravel Backend Integration:
 * =====================================
 * 1. You can host translations on your backend for dynamic updates:
 * 
 *    Route::get('/translations/{locale}', function ($locale) {
 *      return Cache::remember("translations_{$locale}", 86400, function () use ($locale) {
 *        return Translation::where('locale', $locale)->pluck('value', 'key');
 *      });
 *    });
 * 
 * 2. Or use a translation management platform and sync to backend
 * 
 * Usage in components:
 * 
 *    import { useTranslation } from 'react-i18next';
 *    
 *    const MyComponent = () => {
 *      const { t } = useTranslation();
 *      return <Text>{t('common.welcome')}</Text>;
 *    };
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { DEFAULT_LANGUAGE, LANGUAGES } from '@/src/constants';

// Import translation files
import en from './locales/en.json';
import sq from './locales/sq.json';
import mk from './locales/mk.json';
import tr from './locales/tr.json';
import de from './locales/de.json';
import bs from './locales/bs.json';

/**
 * Translation resources
 */
const resources = {
  en: { translation: en },
  sq: { translation: sq },
  mk: { translation: mk },
  tr: { translation: tr },
  de: { translation: de },
  bs: { translation: bs },
};

/**
 * Detect device language and match to supported languages
 */
const getDeviceLanguage = (): string => {
  const deviceLocale = Localization.getLocales()[0]?.languageCode || 'en';
  
  // Check if device language is supported
  const isSupported = LANGUAGES.some((lang) => lang.code === deviceLocale);
  
  return isSupported ? deviceLocale : DEFAULT_LANGUAGE;
};

/**
 * Initialize i18next
 */
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getDeviceLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    
    interpolation: {
      escapeValue: false, // React Native handles escaping
    },
    
    // Namespace configuration
    defaultNS: 'translation',
    ns: ['translation'],
    
    // React options
    react: {
      useSuspense: false, // Disable suspense for React Native
    },
    
    // Debug mode in development
    debug: __DEV__,
  });

/**
 * Change language function
 * Call this when user selects a new language
 * 
 * @param languageCode - Language code to switch to
 */
export const changeLanguage = async (languageCode: string): Promise<void> => {
  await i18n.changeLanguage(languageCode);
};

/**
 * Get current language
 */
export const getCurrentLanguage = (): string => {
  return i18n.language;
};

/**
 * Check if current language is RTL
 * Note: None of our current languages are RTL, but keeping for future Arabic support
 */
export const isRTL = (): boolean => {
  const currentLang = LANGUAGES.find((lang) => lang.code === i18n.language);
  return currentLang?.rtl || false;
};

export default i18n;
