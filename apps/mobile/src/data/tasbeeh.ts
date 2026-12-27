import type { SupportedLanguage } from '@/src/types';

export const TASBEEH_PRESETS = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللهِ',
    transliteration: 'SubhanAllah',
    translation: 'Glory be to Allah',
    targetCount: 33,
    category: 'afterPrayer' as const,
    reward: 'Say after every prayer',
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ للهِ',
    transliteration: 'Alhamdulillah',
    translation: 'All praise is due to Allah',
    targetCount: 33,
    category: 'afterPrayer' as const,
    reward: 'Say after every prayer',
  },
  {
    id: 'allahuakbar',
    arabic: 'اللهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    translation: 'Allah is the Greatest',
    targetCount: 34,
    category: 'afterPrayer' as const,
    reward: 'Say after every prayer',
  },
  {
    id: 'lailahaillallah',
    arabic: 'لَا إِلَهَ إِلَّا اللهُ',
    transliteration: 'La ilaha illallah',
    translation: 'There is no god but Allah',
    targetCount: 100,
    category: 'general' as const,
    reward: 'Best of remembrance',
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللهَ',
    transliteration: 'Astaghfirullah',
    translation: 'I seek forgiveness from Allah',
    targetCount: 100,
    category: 'general' as const,
    reward: 'Seeking forgiveness',
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    transliteration: 'Allahumma salli ala Muhammad',
    translation: 'O Allah, send blessings upon Muhammad',
    targetCount: 100,
    category: 'general' as const,
    reward: 'Sending blessings on the Prophet ﷺ',
  },
];

export const getTasbeehPresets = (language: SupportedLanguage) => {
  const localized = {
    subhanallah: {
      translation: { en: 'Glory be to Allah', sq: 'Lavdi i qoftë Allahut', mk: 'Слава му на Аллах', tr: 'Allah her türlü eksiklikten uzaktır', de: 'Gepriesen sei Allah', bs: 'Slavljen neka je Allah' },
      reward: { en: 'Say after every prayer', sq: 'Thuaje pas çdo namazi', mk: 'Кажувај по секој намаз', tr: 'Her namazdan sonra söyle', de: 'Nach jedem Gebet sprechen', bs: 'Uči nakon svakog namaza' },
    },
    alhamdulillah: {
      translation: { en: 'All praise is due to Allah', sq: 'I gjithë falënderimi i takon Allahut', mk: 'Сета благодарност му припаѓа на Аллах', tr: 'Hamd Allah’adır', de: 'Alles Lob gebührt Allah', bs: 'Sva hvala pripada Allahu' },
      reward: { en: 'Say after every prayer', sq: 'Thuaje pas çdo namazi', mk: 'Кажувај по секој намаз', tr: 'Her namazdan sonra söyle', de: 'Nach jedem Gebet sprechen', bs: 'Uči nakon svakog namaza' },
    },
    allahuakbar: {
      translation: { en: 'Allah is the Greatest', sq: 'Allahu është më i Madhi', mk: 'Аллах е Најголем', tr: 'Allah en büyüktür', de: 'Allah ist der Größte', bs: 'Allah je Najveći' },
      reward: { en: 'Say after every prayer', sq: 'Thuaje pas çdo namazi', mk: 'Кажувај по секој намаз', tr: 'Her namazdan sonra söyle', de: 'Nach jedem Gebet sprechen', bs: 'Uči nakon svakog namaza' },
    },
    lailahaillallah: {
      translation: { en: 'There is no god but Allah', sq: 'Nuk ka zot tjetër përveç Allahut', mk: 'Нема друг бог освен Аллах', tr: 'Allah’tan başka ilah yoktur', de: 'Es gibt keinen Gott außer Allah', bs: 'Nema drugog boga osim Allaha' },
      reward: { en: 'Best of remembrance', sq: 'Përmendja më e mirë', mk: 'Најдобар зикр', tr: 'Zikrin en faziletlisi', de: 'Beste Form des Gedenkens', bs: 'Najbolji zikr' },
    },
    astaghfirullah: {
      translation: { en: 'I seek forgiveness from Allah', sq: 'Kërkoj falje nga Allahu', mk: 'Барам прошка од Аллах', tr: 'Allah’tan bağışlanma dilerim', de: 'Ich bitte Allah um Vergebung', bs: 'Tražim oprost od Allaha' },
      reward: { en: 'Seeking forgiveness', sq: 'Kërkim faljeje', mk: 'Барање прошка', tr: 'Bağışlanma isteme', de: 'Bitte um Vergebung', bs: 'Traženje oprosta' },
    },
    salawat: {
      translation: { en: 'O Allah, send blessings upon Muhammad', sq: 'O Allah, dërgo bekime mbi Muhamedin', mk: 'О Аллах, испрати благослови врз Мухамед', tr: 'Allah’ım, Muhammed’e salât eyle', de: 'O Allah, sende Segen auf Muhammad', bs: 'Allahu, spusti blagoslov na Muhammeda' },
      reward: { en: 'Sending blessings on the Prophet ﷺ', sq: 'Dërgim salavatesh mbi Profetin ﷺ', mk: 'Испраќање салават врз Пратеникот ﷺ', tr: 'Peygambere ﷺ salavat getirmek', de: 'Segenswünsche für den Propheten ﷺ', bs: 'Donošenje salavata na Poslanika ﷺ' },
    },
  } as const;

  return TASBEEH_PRESETS.map((preset) => ({
    ...preset,
    translation: localized[preset.id as keyof typeof localized]?.translation[language] ?? preset.translation,
    reward: localized[preset.id as keyof typeof localized]?.reward[language] ?? preset.reward,
  }));
};
