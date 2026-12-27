import type { CalculationMethod, SupportedLanguage } from '@/src/types';

export const METHODS: Partial<Record<CalculationMethod, { name: Record<SupportedLanguage, string>; description: Record<SupportedLanguage, string> }>> = {
  3: {
    name: { en: 'Muslim World League', sq: 'Lidhja Botërore Islame', mk: 'Светска Муслиманска Лига', tr: 'Dünya Müslüman Birliği', de: 'Muslim World League', bs: 'Muslimanska svjetska liga' },
    description: { en: 'Fajr: 18°, Isha: 17°', sq: 'Sabahu: 18°, Jacia: 17°', mk: 'Сабах: 18°, Јација: 17°', tr: 'İmsak: 18°, Yatsı: 17°', de: 'Fadschr: 18°, Ischa: 17°', bs: 'Sabah: 18°, Jacija: 17°' },
  },
  13: {
    name: { en: 'Diyanet Presidency', sq: 'Kryesia e Dijanetit', mk: 'Претседателство на Дијанет', tr: 'Diyanet İşleri Başkanlığı', de: 'Religionsbehörde Diyanet', bs: 'Predsjedništvo Diyaneta' },
    description: { en: 'Turkish Religious Authority', sq: 'Autoriteti fetar turk', mk: 'Турски верски авторитет', tr: 'Türk Dini Otoritesi', de: 'Türkische Religionsbehörde', bs: 'Turski vjerski autoritet' },
  },
  5: {
    name: { en: 'Egyptian General Authority', sq: 'Autoriteti i Përgjithshëm Egjiptian', mk: 'Египетска генерална управа', tr: 'Mısır Genel Otoritesi', de: 'Ägyptische Behörde', bs: 'Egipatska generalna uprava' },
    description: { en: 'Fajr: 19.5°, Isha: 17.5°', sq: 'Sabahu: 19.5°, Jacia: 17.5°', mk: 'Сабах: 19.5°, Јација: 17.5°', tr: 'İmsak: 19.5°, Yatsı: 17.5°', de: 'Fadschr: 19.5°, Ischa: 17.5°', bs: 'Sabah: 19.5°, Jacija: 17.5°' },
  },
  2: {
    name: { en: 'ISNA', sq: 'ISNA', mk: 'ISNA', tr: 'ISNA', de: 'ISNA', bs: 'ISNA' },
    description: { en: 'North American standard - Fajr: 15°, Isha: 15°', sq: 'Severoamerikan standard - Sabahu: 15°, Jacia: 15°', mk: 'Северноамерикански стандард - Сабах: 15°, Јација: 15°', tr: 'Kuzey Amerika standardı - İmsak: 15°, Yatsı: 15°', de: 'Nordamerika-Standard - Fadschr: 15°, Ischa: 15°', bs: 'Sjevernoamerički standard - Sabah: 15°, Jacija: 15°' },
  },
  4: {
    name: { en: 'Umm Al-Qura', sq: 'Umm Al-Qura', mk: 'Умм Ал-Кура', tr: 'Ümmü’l-Kurâ', de: 'Umm al-Qura', bs: 'Umm al-Qura' },
    description: { en: 'Makkah - Fajr: 18.5°, Isha: 90 min after Maghrib', sq: 'Mekë - Sabahu: 18.5°, Jacia: 90 min pas Akshamit', mk: 'Мека - Сабах: 18.5°, Јација: 90 мин по Акшам', tr: 'Mekke - İmsak: 18.5°, Yatsı: Akşamdan 90 dk sonra', de: 'Mekka - Fadschr: 18.5°, Ischa: 90 Min nach Maghrib', bs: 'Meka - Sabah: 18.5°, Jacija: 90 min nakon Akšama' },
  },
  1: {
    name: { en: 'University of Islamic Sciences, Karachi', sq: 'Universiteti i Shkencave Islame, Karaçi', mk: 'Универзитет за Исламски Науки, Карачи', tr: 'Karachi İslam Bilimleri Üniversitesi', de: 'Universität der Islamischen Wissenschaften, Karachi', bs: 'Univerzitet islamskih nauka u Karačiju' },
    description: { en: 'Fajr: 18°, Isha: 18°', sq: 'Sabahu: 18°, Jacia: 18°', mk: 'Сабах: 18°, Јација: 18°', tr: 'İmsak: 18°, Yatsı: 18°', de: 'Fadschr: 18°, Ischa: 18°', bs: 'Sabah: 18°, Jacija: 18°' },
  },
};
export const METHOD_ORDER: CalculationMethod[] = [3, 13, 5, 2, 4, 1];
export const methodFor = (id: CalculationMethod) => METHODS[id] ?? METHODS[3]!;
