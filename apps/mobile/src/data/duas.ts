/**
 * ImaanRising - Duas Collection Data
 * 
 * Collection of authentic duas from Quran and Sunnah organized by category.
 */

import type { Dua, SupportedLanguage } from '../types';

export type DuaCategory = 
  | 'morning_evening'
  | 'prayer'
  | 'sleeping'
  | 'eating'
  | 'travel'
  | 'protection'
  | 'forgiveness'
  | 'guidance'
  | 'daily';

export interface DuaCategoryInfo {
  id: DuaCategory;
  name: string;
  arabicName: string;
  icon: string;
  description: string;
}

type LocalizedCopy = Record<SupportedLanguage, string>;

export const DUA_CATEGORIES: DuaCategoryInfo[] = [
  { id: 'morning_evening', name: 'Morning & Evening', arabicName: 'أذكار الصباح والمساء', icon: 'sun', description: 'Duas for morning and evening remembrance' },
  { id: 'prayer', name: 'Prayer', arabicName: 'أذكار الصلاة', icon: 'mosque', description: 'Duas related to prayer' },
  { id: 'sleeping', name: 'Sleeping', arabicName: 'أذكار النوم', icon: 'moon', description: 'Duas before and after sleeping' },
  { id: 'eating', name: 'Eating & Drinking', arabicName: 'أذكار الطعام', icon: 'food', description: 'Duas for eating and drinking' },
  { id: 'travel', name: 'Travel', arabicName: 'أذكار السفر', icon: 'plane', description: 'Duas for traveling' },
  { id: 'protection', name: 'Protection', arabicName: 'أذكار الحماية', icon: 'shield', description: 'Duas for protection and safety' },
  { id: 'forgiveness', name: 'Forgiveness', arabicName: 'أذكار الاستغفار', icon: 'heart', description: 'Duas seeking forgiveness' },
  { id: 'guidance', name: 'Guidance', arabicName: 'أذكار الهداية', icon: 'compass', description: 'Duas seeking guidance' },
  { id: 'daily', name: 'Daily Life', arabicName: 'أذكار اليوم', icon: 'calendar', description: 'Everyday duas and supplications' },
];

export const DUAS: (Dua & { category: DuaCategory })[] = [
  // Morning & Evening
  {
    id: 'morning_1',
    category: 'morning_evening',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَٰهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ',
    transliteration: 'Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah',
    translation: 'We have entered the morning and the dominion belongs to Allah. All praise is due to Allah. There is no god but Allah alone, without partner.',
    occasion: 'To be said in the morning',
    source: 'Abu Dawud',
  },
  {
    id: 'morning_2',
    category: 'morning_evening',
    arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    transliteration: 'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namut, wa ilayk an-nushur',
    translation: 'O Allah, by You we enter the morning, by You we enter the evening, by You we live, by You we die, and to You is the resurrection.',
    occasion: 'Morning remembrance',
    source: 'At-Tirmidhi',
  },
  {
    id: 'evening_1',
    category: 'morning_evening',
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَٰهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ',
    transliteration: 'Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah',
    translation: 'We have entered the evening and the dominion belongs to Allah. All praise is due to Allah. There is no god but Allah alone, without partner.',
    occasion: 'To be said in the evening',
    source: 'Abu Dawud',
  },
  {
    id: 'morning_3',
    category: 'morning_evening',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',
    transliteration: 'Allahumma inni as\'alukal-\'afwa wal-\'afiyata fid-dunya wal-akhirah',
    translation: 'O Allah, I ask You for forgiveness and well-being in this world and the Hereafter.',
    occasion: 'Morning and evening',
    source: 'Ibn Majah',
  },
  
  // Prayer
  {
    id: 'prayer_1',
    category: 'prayer',
    arabic: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلاَ إِلَٰهَ غَيْرُكَ',
    transliteration: 'Subhanaka Allahumma wa bihamdika, wa tabarakasmuka, wa ta\'ala jadduka, wa la ilaha ghayruk',
    translation: 'Glory be to You, O Allah, and praise. Blessed is Your name, exalted is Your majesty, and there is no god but You.',
    occasion: 'Opening supplication in prayer',
    source: 'Abu Dawud',
  },
  {
    id: 'prayer_2',
    category: 'prayer',
    arabic: 'اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ',
    transliteration: 'Allahumma ba\'id bayni wa bayna khatayaya kama ba\'adta baynal-mashriqi wal-maghrib',
    translation: 'O Allah, distance me from my sins as You have distanced the East from the West.',
    occasion: 'Opening supplication in prayer',
    source: 'Bukhari & Muslim',
  },
  {
    id: 'prayer_3',
    category: 'prayer',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina \'adhaban-nar',
    translation: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    occasion: 'Before ending prayer',
    source: 'Quran 2:201',
  },
  
  // Sleeping
  {
    id: 'sleeping_1',
    category: 'sleeping',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya',
    translation: 'In Your name, O Allah, I die and I live.',
    occasion: 'Before sleeping',
    source: 'Bukhari',
  },
  {
    id: 'sleeping_2',
    category: 'sleeping',
    arabic: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    transliteration: 'Allahumma qini \'adhabaka yawma tab\'athu \'ibadak',
    translation: 'O Allah, save me from Your punishment on the Day You resurrect Your servants.',
    occasion: 'Before sleeping',
    source: 'Abu Dawud',
  },
  {
    id: 'waking_1',
    category: 'sleeping',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration: 'Alhamdu lillahil-ladhi ahyana ba\'da ma amatana wa ilayhin-nushur',
    translation: 'All praise is for Allah who gave us life after having taken it from us and unto Him is the resurrection.',
    occasion: 'Upon waking up',
    source: 'Bukhari',
  },
  
  // Eating & Drinking
  {
    id: 'eating_1',
    category: 'eating',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah',
    translation: 'In the name of Allah.',
    occasion: 'Before eating',
    source: 'Bukhari & Muslim',
  },
  {
    id: 'eating_2',
    category: 'eating',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
    transliteration: 'Alhamdu lillahil-ladhi at\'amana wa saqana wa ja\'alana muslimin',
    translation: 'All praise is due to Allah who fed us and gave us drink, and made us Muslims.',
    occasion: 'After eating',
    source: 'Abu Dawud',
  },
  {
    id: 'eating_3',
    category: 'eating',
    arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيهِ وَأَطْعِمْنَا خَيْرًا مِنْهُ',
    transliteration: 'Allahumma barik lana fihi wa at\'imna khayran minhu',
    translation: 'O Allah, bless it for us and feed us with something better than it.',
    occasion: 'After drinking milk',
    source: 'Abu Dawud',
  },
  
  // Travel
  {
    id: 'travel_1',
    category: 'travel',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ',
    transliteration: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin',
    translation: 'Glory be to Him who has subjected this to us, and we could not have done it ourselves.',
    occasion: 'When boarding a vehicle',
    source: 'Quran 43:13',
  },
  {
    id: 'travel_2',
    category: 'travel',
    arabic: 'اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَٰذَا الْبِرَّ وَالتَّقْوَى',
    transliteration: 'Allahumma inna nas\'aluka fi safarina hadhal-birra wat-taqwa',
    translation: 'O Allah, we ask You for righteousness and piety in this journey of ours.',
    occasion: 'When starting a journey',
    source: 'Muslim',
  },
  {
    id: 'travel_3',
    category: 'travel',
    arabic: 'اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَٰذَا وَاطْوِ عَنَّا بُعْدَهُ',
    transliteration: 'Allahumma hawwin \'alayna safarana hadha watwi \'anna bu\'dahu',
    translation: 'O Allah, ease this journey of ours and make its distance short for us.',
    occasion: 'During travel',
    source: 'Muslim',
  },
  
  // Protection
  {
    id: 'protection_1',
    category: 'protection',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A\'udhu bi kalimatillahit-tammati min sharri ma khalaq',
    translation: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    occasion: 'For protection',
    source: 'Muslim',
  },
  {
    id: 'protection_2',
    category: 'protection',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahil-ladhi la yadurru ma\'asmihi shay\'un fil-ardi wa la fis-sama\'i wa huwas-Sami\'ul-\'Alim',
    translation: 'In the name of Allah, with whose name nothing on earth or in the heaven can cause harm, and He is the All-Hearing, All-Knowing.',
    occasion: 'Morning and evening protection',
    source: 'Abu Dawud',
  },
  {
    id: 'protection_3',
    category: 'protection',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ',
    transliteration: 'Allahumma inni a\'udhu bika minal-hammi wal-hazan',
    translation: 'O Allah, I seek refuge in You from anxiety and grief.',
    occasion: 'When feeling anxious or sad',
    source: 'Bukhari',
  },
  
  // Forgiveness
  {
    id: 'forgiveness_1',
    category: 'forgiveness',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الَّذِي لاَ إِلَٰهَ إِلاَّ هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha-lladhi la ilaha illa Huwal-Hayyul-Qayyumu wa atubu ilayh',
    translation: 'I seek the forgiveness of Allah, there is no god but He, the Ever-Living, the Self-Subsisting, and I turn to Him in repentance.',
    occasion: 'Seeking forgiveness',
    source: 'Abu Dawud',
  },
  {
    id: 'forgiveness_2',
    category: 'forgiveness',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي، لاَ إِلَٰهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ',
    transliteration: 'Allahumma anta Rabbi, la ilaha illa anta, khalaqtani wa ana \'abduk',
    translation: 'O Allah, You are my Lord, there is no god but You. You created me and I am Your servant.',
    occasion: 'Master supplication for forgiveness (Sayyid al-Istighfar)',
    source: 'Bukhari',
  },
  {
    id: 'forgiveness_3',
    category: 'forgiveness',
    arabic: 'رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
    transliteration: 'Rabbighfir li wa tub \'alayya innaka antat-Tawwabur-Rahim',
    translation: 'My Lord, forgive me and accept my repentance. You are the Accepting of Repentance, the Merciful.',
    occasion: 'Seeking forgiveness',
    source: 'Abu Dawud',
  },
  
  // Guidance
  {
    id: 'guidance_1',
    category: 'guidance',
    arabic: 'اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي',
    transliteration: 'Allahummah-dini wa saddidni',
    translation: 'O Allah, guide me and direct me to the right path.',
    occasion: 'Asking for guidance',
    source: 'Muslim',
  },
  {
    id: 'guidance_2',
    category: 'guidance',
    arabic: 'رَبِّ زِدْنِي عِلْمًا',
    transliteration: 'Rabbi zidni \'ilma',
    translation: 'My Lord, increase me in knowledge.',
    occasion: 'Seeking knowledge',
    source: 'Quran 20:114',
  },
  {
    id: 'guidance_3',
    category: 'guidance',
    arabic: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ',
    transliteration: 'Allahumma inni astakhiruka bi\'ilmika wa astaqdiruka bi qudratik',
    translation: 'O Allah, I seek Your guidance by virtue of Your knowledge, and I seek ability by virtue of Your power.',
    occasion: 'Istikhara prayer - seeking guidance for decisions',
    source: 'Bukhari',
  },
  
  // Daily Life
  {
    id: 'daily_1',
    category: 'daily',
    arabic: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ، وَلاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ',
    transliteration: 'Bismillah, tawakkaltu \'alallah, wa la hawla wa la quwwata illa billah',
    translation: 'In the name of Allah, I place my trust in Allah, there is no might and no power except with Allah.',
    occasion: 'When leaving home',
    source: 'Abu Dawud',
  },
  {
    id: 'daily_2',
    category: 'daily',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    transliteration: 'Allahumma inni a\'udhu bika minal-khubthi wal-khaba\'ith',
    translation: 'O Allah, I seek refuge in You from evil and evil spirits.',
    occasion: 'When entering the restroom',
    source: 'Bukhari & Muslim',
  },
  {
    id: 'daily_3',
    category: 'daily',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَذْهَبَ عَنِّي الْأَذَىٰ وَعَافَانِي',
    transliteration: 'Alhamdu lillahil-ladhi adh-haba \'annil-adha wa \'afani',
    translation: 'All praise is due to Allah who removed harm from me and gave me well-being.',
    occasion: 'When leaving the restroom',
    source: 'Ibn Majah',
  },
  {
    id: 'daily_4',
    category: 'daily',
    arabic: 'اللَّهُمَّ بَارِكْ لِي فِي مَا رَزَقْتَنِي وَقِنِي عَذَابَ النَّارِ',
    transliteration: 'Allahumma barik li fima razaqtani wa qini \'adhaban-nar',
    translation: 'O Allah, bless me in what You have provided for me, and protect me from the punishment of the Fire.',
    occasion: 'After wearing clothes',
    source: 'Abu Dawud',
  },
  {
    id: 'daily_5',
    category: 'daily',
    arabic: 'جَزَاكَ اللَّهُ خَيْرًا',
    transliteration: 'Jazakallahu khayran',
    translation: 'May Allah reward you with goodness.',
    occasion: 'When thanking someone',
    source: 'At-Tirmidhi',
  },
];

const DUA_CATEGORY_COPY: Record<DuaCategory, { name: LocalizedCopy; description: LocalizedCopy }> = {
  morning_evening: {
    name: { en: 'Morning & Evening', sq: 'Mëngjes & Mbrëmje', mk: 'Утро и Вечер', tr: 'Sabah ve Akşam', de: 'Morgen & Abend', bs: 'Jutro i Večer' },
    description: {
      en: 'Duas for morning and evening remembrance',
      sq: 'Dua për përmendjen e mëngjesit dhe mbrëmjes',
      mk: 'Дови за утрински и вечерен зикр',
      tr: 'Sabah ve akşam zikri duaları',
      de: 'Bittgebete für Morgen- und Abendgedenken',
      bs: 'Dove za jutarnji i večernji zikr',
    },
  },
  prayer: {
    name: { en: 'Prayer', sq: 'Namazi', mk: 'Намаз', tr: 'Namaz', de: 'Gebet', bs: 'Namaz' },
    description: {
      en: 'Duas related to prayer',
      sq: 'Dua që lidhen me namazin',
      mk: 'Дови поврзани со намазот',
      tr: 'Namazla ilgili dualar',
      de: 'Bittgebete rund ums Gebet',
      bs: 'Dove vezane za namaz',
    },
  },
  sleeping: {
    name: { en: 'Sleeping', sq: 'Gjumi', mk: 'Спиење', tr: 'Uyku', de: 'Schlaf', bs: 'Spavanje' },
    description: {
      en: 'Duas before and after sleeping',
      sq: 'Dua para dhe pas gjumit',
      mk: 'Дови пред и по спиење',
      tr: 'Uyumadan önce ve sonra dualar',
      de: 'Bittgebete vor und nach dem Schlafen',
      bs: 'Dove prije i poslije spavanja',
    },
  },
  eating: {
    name: { en: 'Eating & Drinking', sq: 'Ushqim & Pije', mk: 'Јадење и Пиење', tr: 'Yeme & İçme', de: 'Essen & Trinken', bs: 'Jelo i Piće' },
    description: {
      en: 'Duas for eating and drinking',
      sq: 'Dua për ushqim dhe pije',
      mk: 'Дови за јадење и пиење',
      tr: 'Yeme ve içme duaları',
      de: 'Bittgebete für Essen und Trinken',
      bs: 'Dove za jelo i piće',
    },
  },
  travel: {
    name: { en: 'Travel', sq: 'Udhëtim', mk: 'Патување', tr: 'Yolculuk', de: 'Reise', bs: 'Putovanje' },
    description: {
      en: 'Duas for traveling',
      sq: 'Dua për udhëtim',
      mk: 'Дови за патување',
      tr: 'Yolculuk duaları',
      de: 'Bittgebete für Reisen',
      bs: 'Dove za putovanje',
    },
  },
  protection: {
    name: { en: 'Protection', sq: 'Mbrojtje', mk: 'Заштита', tr: 'Korunma', de: 'Schutz', bs: 'Zaštita' },
    description: {
      en: 'Duas for protection and safety',
      sq: 'Dua për mbrojtje dhe siguri',
      mk: 'Дови за заштита и сигурност',
      tr: 'Korunma ve güvenlik duaları',
      de: 'Bittgebete für Schutz und Sicherheit',
      bs: 'Dove za zaštitu i sigurnost',
    },
  },
  forgiveness: {
    name: { en: 'Forgiveness', sq: 'Falje', mk: 'Простување', tr: 'Bağışlanma', de: 'Vergebung', bs: 'Oprost' },
    description: {
      en: 'Duas seeking forgiveness',
      sq: 'Dua për kërkim faljeje',
      mk: 'Дови за барање прошка',
      tr: 'Bağışlanma dileme duaları',
      de: 'Bittgebete um Vergebung',
      bs: 'Dove za traženje oprosta',
    },
  },
  guidance: {
    name: { en: 'Guidance', sq: 'Udhëzim', mk: 'Упатство', tr: 'Hidayet', de: 'Rechtleitung', bs: 'Uputa' },
    description: {
      en: 'Duas seeking guidance',
      sq: 'Dua për kërkim udhëzimi',
      mk: 'Дови за барање упатство',
      tr: 'Hidayet isteme duaları',
      de: 'Bittgebete um Rechtleitung',
      bs: 'Dove za traženje upute',
    },
  },
  daily: {
    name: { en: 'Daily Life', sq: 'Jeta e Përditshme', mk: 'Секојдневен Живот', tr: 'Günlük Hayat', de: 'Alltag', bs: 'Svakodnevni Život' },
    description: {
      en: 'Everyday duas and supplications',
      sq: 'Dua dhe lutje të përditshme',
      mk: 'Секојдневни дови и молитви',
      tr: 'Günlük dualar ve yakarışlar',
      de: 'Alltägliche Bittgebete',
      bs: 'Svakodnevne dove i molbe',
    },
  },
};

const DUA_COPY: Record<string, { translation: LocalizedCopy; occasion: LocalizedCopy }> = {
  morning_1: {
    translation: { en: 'We have entered the morning and the dominion belongs to Allah. All praise is due to Allah. There is no god but Allah alone, without partner.', sq: 'Hymë në mëngjes dhe sundimi i përket Allahut. I gjithë falënderimi i takon Allahut. Nuk ka zot tjetër përveç Allahut, Një e i pashoq.', mk: 'Влеговме во утрото и власта Му припаѓа на Аллах. Сета благодарност е за Аллах. Нема друг бог освен Аллах, Единствениот, без содружник.', tr: 'Sabaha ulaştık, mülk Allah’ındır. Hamd Allah’a mahsustur. Allah’tan başka ilah yoktur, O tektir ve ortağı yoktur.', de: 'Wir haben den Morgen erreicht und die Herrschaft gehört Allah. Alles Lob gebührt Allah. Es gibt keinen Gott außer Allah, allein und ohne Teilhaber.', bs: 'Dočekali smo jutro i vlast pripada Allahu. Sva hvala pripada Allahu. Nema drugog boga osim Allaha Jedinog, Koji nema sudruga.' },
    occasion: { en: 'To be said in the morning', sq: 'Thuhet në mëngjes', mk: 'Се кажува наутро', tr: 'Sabah okunur', de: 'Am Morgen sprechen', bs: 'Uči se ujutro' },
  },
  morning_2: {
    translation: { en: 'O Allah, by You we enter the morning, by You we enter the evening, by You we live, by You we die, and to You is the resurrection.', sq: 'O Allah, me Ty hymë në mëngjes, me Ty hymë në mbrëmje, me Ty jetojmë, me Ty vdesim dhe tek Ti është ringjallja.', mk: 'О Аллах, со Тебе влегуваме во утрото, со Тебе во вечерта, со Тебе живееме, со Тебе умираме и кај Тебе е воскресението.', tr: 'Allah’ım, Seninle sabaha erdik, Seninle akşama eriştik, Seninle yaşarız, Seninle ölürüz ve dönüş Sanadır.', de: 'O Allah, durch Dich erreichen wir den Morgen, durch Dich den Abend, durch Dich leben wir, durch Dich sterben wir und zu Dir ist die Auferstehung.', bs: 'Allahu, s Tobom osvanusmo, s Tobom omrkavamo, s Tobom živimo, s Tobom umiremo i Tebi je proživljenje.' },
    occasion: { en: 'Morning remembrance', sq: 'Përmendje e mëngjesit', mk: 'Утрински зикр', tr: 'Sabah zikri', de: 'Morgengedenken', bs: 'Jutarnji zikr' },
  },
  evening_1: {
    translation: { en: 'We have entered the evening and the dominion belongs to Allah. All praise is due to Allah. There is no god but Allah alone, without partner.', sq: 'Hymë në mbrëmje dhe sundimi i përket Allahut. I gjithë falënderimi i takon Allahut. Nuk ka zot tjetër përveç Allahut, Një e i pashoq.', mk: 'Влеговме во вечерта и власта Му припаѓа на Аллах. Сета благодарност е за Аллах. Нема друг бог освен Аллах, Единствениот, без содружник.', tr: 'Akşama ulaştık, mülk Allah’ındır. Hamd Allah’a mahsustur. Allah’tan başka ilah yoktur, O tektir ve ortağı yoktur.', de: 'Wir haben den Abend erreicht und die Herrschaft gehört Allah. Alles Lob gebührt Allah. Es gibt keinen Gott außer Allah, allein und ohne Teilhaber.', bs: 'Dočekali smo večer i vlast pripada Allahu. Sva hvala pripada Allahu. Nema drugog boga osim Allaha Jedinog, Koji nema sudruga.' },
    occasion: { en: 'To be said in the evening', sq: 'Thuhet në mbrëmje', mk: 'Се кажува навечер', tr: 'Akşam okunur', de: 'Am Abend sprechen', bs: 'Uči se navečer' },
  },
  morning_3: {
    translation: { en: 'O Allah, I ask You for forgiveness and well-being in this world and the Hereafter.', sq: 'O Allah, të kërkoj falje dhe mirëqenie në këtë botë dhe në Ahiret.', mk: 'О Аллах, Те молам за прошка и благосостојба на овој и на оној свет.', tr: 'Allah’ım, Senden bu dünyada da ahirette de af ve afiyet dilerim.', de: 'O Allah, ich bitte Dich um Vergebung und Wohlergehen im Diesseits und Jenseits.', bs: 'Allahu, molim Te za oprost i dobrobit na ovom i na budućem svijetu.' },
    occasion: { en: 'Morning and evening', sq: 'Mëngjes dhe mbrëmje', mk: 'Утро и вечер', tr: 'Sabah ve akşam', de: 'Morgen und Abend', bs: 'Jutro i večer' },
  },
  prayer_1: {
    translation: { en: 'Glory be to You, O Allah, and praise. Blessed is Your name, exalted is Your majesty, and there is no god but You.', sq: 'Lavdi qoftë Ty, o Allah, dhe falënderimi. I bekuar është emri Yt, e lartësuar madhështia Jote dhe s’ka zot tjetër përveç Teje.', mk: 'Слава Тебе, о Аллах, и благодарност. Благословено е Твоето име, возвишена е Твојата величина и нема друг бог освен Тебе.', tr: 'Seni tenzih ederim Allah’ım ve hamd Sanadır. İsmin mübarektir, şanın yücedir ve Senden başka ilah yoktur.', de: 'Preis sei Dir, o Allah, und Lob gebührt Dir. Gesegnet ist Dein Name, erhaben ist Deine Majestät, und es gibt keinen Gott außer Dir.', bs: 'Slavljen neka si, Allahu, i Tebi pripada hvala. Blagoslovljeno je Tvoje ime, uzvišeno je Tvoje veličanstvo i nema drugog boga osim Tebe.' },
    occasion: { en: 'Opening supplication in prayer', sq: 'Lutje hyrëse në namaz', mk: 'Почетна молитва во намаз', tr: 'Namaz açılış duası', de: 'Eröffnungsbittgebet im Gebet', bs: 'Početna dova u namazu' },
  },
  prayer_2: {
    translation: { en: 'O Allah, distance me from my sins as You have distanced the East from the West.', sq: 'O Allah, largoji mëkatet e mia prej meje ashtu siç e ke larguar lindjen nga perëndimi.', mk: 'О Аллах, оддалечи ме од моите гревови како што го оддалечи истокот од западот.', tr: 'Allah’ım, günahlarımı benden doğu ile batı arasını uzaklaştırdığın gibi uzaklaştır.', de: 'O Allah, entferne mich von meinen Sünden, wie Du den Osten vom Westen entfernt hast.', bs: 'Allahu, udalji me od mojih grijeha kao što si udaljio istok od zapada.' },
    occasion: { en: 'Opening supplication in prayer', sq: 'Lutje hyrëse në namaz', mk: 'Почетна молитва во намаз', tr: 'Namaz açılış duası', de: 'Eröffnungsbittgebet im Gebet', bs: 'Početna dova u namazu' },
  },
  prayer_3: {
    translation: { en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.', sq: 'Zoti ynë, na jep të mira në këtë botë dhe në Ahiret dhe na ruaj nga dënimi i Zjarrit.', mk: 'Господару наш, дај ни добро на овој свет и добро на Оној свет, и заштити нè од казната на Огнот.', tr: 'Rabbimiz, bize dünyada iyilik, ahirette de iyilik ver ve bizi ateş azabından koru.', de: 'Unser Herr, gib uns Gutes im Diesseits und Gutes im Jenseits und bewahre uns vor der Strafe des Feuers.', bs: 'Gospodaru naš, podari nam dobro na ovom svijetu i dobro na budućem svijetu, i sačuvaj nas kazne Vatre.' },
    occasion: { en: 'Before ending prayer', sq: 'Para përfundimit të namazit', mk: 'Пред завршување на намазот', tr: 'Namazı bitirmeden önce', de: 'Vor dem Ende des Gebets', bs: 'Prije završetka namaza' },
  },
  sleeping_1: {
    translation: { en: 'In Your name, O Allah, I die and I live.', sq: 'Me emrin Tënd, o Allah, vdes dhe jetoj.', mk: 'Со Твоето име, о Аллах, умирам и живеам.', tr: 'Allah’ım, Senin adınla ölür ve yaşarım.', de: 'In Deinem Namen, o Allah, sterbe ich und lebe ich.', bs: 'S Tvojim imenom, Allahu, umirem i živim.' },
    occasion: { en: 'Before sleeping', sq: 'Para gjumit', mk: 'Пред спиење', tr: 'Uyumadan önce', de: 'Vor dem Schlafen', bs: 'Prije spavanja' },
  },
  sleeping_2: {
    translation: { en: 'O Allah, save me from Your punishment on the Day You resurrect Your servants.', sq: 'O Allah, më ruaj nga dënimi Yt në Ditën kur do t’i ringjallësh robërit e Tu.', mk: 'О Аллах, спаси ме од Твојата казна на Денот кога ќе ги воскресиш Твоите слуги.', tr: 'Allah’ım, kullarını dirilteceğin gün beni azabından koru.', de: 'O Allah, bewahre mich vor Deiner Strafe an dem Tag, an dem Du Deine Diener auferweckst.', bs: 'Allahu, sačuvaj me Tvoje kazne na Dan kada ćeš proživjeti Svoje robove.' },
    occasion: { en: 'Before sleeping', sq: 'Para gjumit', mk: 'Пред спиење', tr: 'Uyumadan önce', de: 'Vor dem Schlafen', bs: 'Prije spavanja' },
  },
  waking_1: {
    translation: { en: 'All praise is for Allah who gave us life after having taken it from us and unto Him is the resurrection.', sq: 'I gjithë falënderimi është për Allahun, i Cili na dha jetë pasi na e mori dhe tek Ai është ringjallja.', mk: 'Сета благодарност е за Аллах, Кој ни даде живот откако ни го одзеде, и кај Него е воскресението.', tr: 'Bizi öldürdükten sonra dirilten Allah’a hamdolsun; dönüş O’nadır.', de: 'Alles Lob gebührt Allah, Der uns Leben gab, nachdem Er es uns genommen hatte, und zu Ihm ist die Auferstehung.', bs: 'Sva hvala pripada Allahu Koji nas je oživio nakon što nam je oduzeo život; Njemu je proživljenje.' },
    occasion: { en: 'Upon waking up', sq: 'Kur zgjohesh', mk: 'При будење', tr: 'Uyanınca', de: 'Beim Aufwachen', bs: 'Pri buđenju' },
  },
  eating_1: {
    translation: { en: 'In the name of Allah.', sq: 'Me emrin e Allahut.', mk: 'Во името на Аллах.', tr: 'Allah’ın adıyla.', de: 'Im Namen Allahs.', bs: 'U ime Allaha.' },
    occasion: { en: 'Before eating', sq: 'Para ngrënies', mk: 'Пред јадење', tr: 'Yemekten önce', de: 'Vor dem Essen', bs: 'Prije jela' },
  },
  eating_2: {
    translation: { en: 'All praise is due to Allah who fed us and gave us drink, and made us Muslims.', sq: 'I gjithë falënderimi i takon Allahut që na ushqeu, na dha të pimë dhe na bëri muslimanë.', mk: 'Сета благодарност Му припаѓа на Аллах, Кој нè нахрани, нè напои и нè направи муслимани.', tr: 'Bizi doyuran, içiren ve bizi Müslüman kılan Allah’a hamdolsun.', de: 'Alles Lob gebührt Allah, Der uns speiste, uns trinken gab und uns zu Muslimen machte.', bs: 'Sva hvala pripada Allahu Koji nas je nahranio, napojio i učinio muslimanima.' },
    occasion: { en: 'After eating', sq: 'Pas ngrënies', mk: 'По јадење', tr: 'Yemekten sonra', de: 'Nach dem Essen', bs: 'Poslije jela' },
  },
  eating_3: {
    translation: { en: 'O Allah, bless it for us and feed us with something better than it.', sq: 'O Allah, bekoje për ne dhe na ushqe me diçka më të mirë se ajo.', mk: 'О Аллах, благослови го за нас и нахрани нè со нешто подобро од него.', tr: 'Allah’ım, bunu bizim için bereketli kıl ve bize bundan daha hayırlısını nasip et.', de: 'O Allah, segne es für uns und gib uns etwas Besseres dafür.', bs: 'Allahu, podari nam bereket u ovome i nahrani nas nečim boljim od toga.' },
    occasion: { en: 'After drinking milk', sq: 'Pas pirjes së qumështit', mk: 'По пиење млеко', tr: 'Süt içtikten sonra', de: 'Nach dem Trinken von Milch', bs: 'Nakon pijenja mlijeka' },
  },
  travel_1: {
    translation: { en: 'Glory be to Him who has subjected this to us, and we could not have done it ourselves.', sq: 'Lavdi Atij që na e nënshtroi këtë, sepse ne vetë nuk do të mund ta bënim.', mk: 'Слава Му на Оној Кој ни го потчини ова, а ние сами не ќе можевме.', tr: 'Bunu bize boyun eğdiren Allah’ı tesbih ederiz; biz buna güç yetiremezdik.', de: 'Preis sei Dem, Der uns dies dienstbar gemacht hat, denn wir hätten es selbst nicht vermocht.', bs: 'Slavljen neka je Onaj Koji nam je ovo potčinio, a mi to sami ne bismo mogli.' },
    occasion: { en: 'When boarding a vehicle', sq: 'Kur hipën në mjet', mk: 'При влегување во превозно средство', tr: 'Araca binerken', de: 'Beim Besteigen eines Fahrzeugs', bs: 'Pri ulasku u prevozno sredstvo' },
  },
  travel_2: {
    translation: { en: 'O Allah, we ask You for righteousness and piety in this journey of ours.', sq: 'O Allah, në këtë udhëtimin tonë të kërkojmë mirësi dhe devotshmëri.', mk: 'О Аллах, Те молиме за добрина и богобојазливост на ова наше патување.', tr: 'Allah’ım, bu yolculuğumuzda Senden iyilik ve takva isteriz.', de: 'O Allah, wir bitten Dich auf dieser Reise um Rechtschaffenheit und Gottesfurcht.', bs: 'Allahu, u ovom našem putovanju molimo Te za dobročinstvo i bogobojaznost.' },
    occasion: { en: 'When starting a journey', sq: 'Kur fillon udhëtimin', mk: 'Кога започнува патување', tr: 'Yolculuğa başlarken', de: 'Beim Beginn einer Reise', bs: 'Pri polasku na put' },
  },
  travel_3: {
    translation: { en: 'O Allah, ease this journey of ours and make its distance short for us.', sq: 'O Allah, na e lehtëso këtë udhëtim dhe na e shkurto largësinë e tij.', mk: 'О Аллах, олесни ни го ова патување и скрати ни ја неговата далечина.', tr: 'Allah’ım, bu yolculuğumuzu bize kolaylaştır ve mesafesini kısalt.', de: 'O Allah, erleichtere uns diese Reise und verkürze uns ihre Entfernung.', bs: 'Allahu, olakšaj nam ovo putovanje i skrati nam njegovu daljinu.' },
    occasion: { en: 'During travel', sq: 'Gjatë udhëtimit', mk: 'За време на патување', tr: 'Yolculuk sırasında', de: 'Während der Reise', bs: 'Tokom putovanja' },
  },
  protection_1: {
    translation: { en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.', sq: 'Kërkoj mbrojtje me fjalët e përsosura të Allahut nga e keqja e asaj që ka krijuar.', mk: 'Барам засолниште во совршените зборови на Аллах од злото на она што го создал.', tr: 'Allah’ın eksiksiz kelimeleriyle, yarattıklarının şerrinden sığınırım.', de: 'Ich suche Zuflucht in den vollkommenen Worten Allahs vor dem Übel dessen, was Er erschaffen hat.', bs: 'Utječem se savršenim Allahovim riječima od zla onoga što je stvorio.' },
    occasion: { en: 'For protection', sq: 'Për mbrojtje', mk: 'За заштита', tr: 'Korunmak için', de: 'Zum Schutz', bs: 'Za zaštitu' },
  },
  protection_2: {
    translation: { en: 'In the name of Allah, with whose name nothing on earth or in the heaven can cause harm, and He is the All-Hearing, All-Knowing.', sq: 'Me emrin e Allahut, me emrin e të Cilit asgjë në tokë e as në qiell nuk mund të dëmtojë, dhe Ai është Dëgjuesi, i Dijshmi.', mk: 'Во името на Аллах, со Чие име ништо на земјата ниту на небото не може да наштети, и Тој е Слушачот, Сезнајниот.', tr: 'Yerde ve gökte hiçbir şeyin adıyla zarar veremeyeceği Allah’ın adıyla; O işitendir, bilendir.', de: 'Im Namen Allahs, mit Dessen Namen weder auf der Erde noch im Himmel etwas schaden kann. Er ist der Allhörende, der Allwissende.', bs: 'U ime Allaha, s Čijim imenom ništa na Zemlji niti na nebu ne može nauditi; On sve čuje i sve zna.' },
    occasion: { en: 'Morning and evening protection', sq: 'Mbrojtje në mëngjes dhe mbrëmje', mk: 'Утринска и вечерна заштита', tr: 'Sabah ve akşam korunma', de: 'Schutz am Morgen und Abend', bs: 'Jutarnja i večernja zaštita' },
  },
  protection_3: {
    translation: { en: 'O Allah, I seek refuge in You from anxiety and grief.', sq: 'O Allah, kërkoj mbrojtje tek Ti nga shqetësimi dhe pikëllimi.', mk: 'О Аллах, барам засолниште кај Тебе од грижа и тага.', tr: 'Allah’ım, kederden ve üzüntüden Sana sığınırım.', de: 'O Allah, ich suche Zuflucht bei Dir vor Sorge und Trauer.', bs: 'Allahu, utječem Ti se od brige i tuge.' },
    occasion: { en: 'When feeling anxious or sad', sq: 'Kur ndihesh i shqetësuar ose i trishtuar', mk: 'Кога се чувствуваш вознемирено или тажно', tr: 'Kaygı veya üzüntü hissedildiğinde', de: 'Bei Angst oder Traurigkeit', bs: 'Kada osjećaš tjeskobu ili tugu' },
  },
  forgiveness_1: {
    translation: { en: 'I seek the forgiveness of Allah, there is no god but He, the Ever-Living, the Self-Subsisting, and I turn to Him in repentance.', sq: 'Kërkoj faljen e Allahut, s’ka zot tjetër përveç Tij, të Gjallit, të Përhershmit, dhe tek Ai pendohem.', mk: 'Барам прошка од Аллах; нема друг бог освен Него, Живиот, Вечниот, и кон Него се каам.', tr: 'Diri ve Kayyum olan Allah’tan bağışlanma dilerim; O’ndan başka ilah yoktur ve O’na tevbe ederim.', de: 'Ich bitte Allah um Vergebung; es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen, und ich wende mich reumütig zu Ihm.', bs: 'Tražim oprost od Allaha; nema drugog boga osim Njega, Živog i Vječnog, i Njemu se kajem.' },
    occasion: { en: 'Seeking forgiveness', sq: 'Kërkim faljeje', mk: 'Барање прошка', tr: 'Bağışlanma isteme', de: 'Um Vergebung bitten', bs: 'Traženje oprosta' },
  },
  forgiveness_2: {
    translation: { en: 'O Allah, You are my Lord, there is no god but You. You created me and I am Your servant.', sq: 'O Allah, Ti je Zoti im, s’ka zot tjetër përveç Teje. Ti më krijove dhe unë jam robi Yt.', mk: 'О Аллах, Ти си мој Господар, нема друг бог освен Тебе. Ти ме создаде и јас сум Твој слуга.', tr: 'Allah’ım, Sen benim Rabbimsin. Senden başka ilah yoktur. Beni Sen yarattın ve ben Senin kulunum.', de: 'O Allah, Du bist mein Herr, es gibt keinen Gott außer Dir. Du hast mich erschaffen und ich bin Dein Diener.', bs: 'Allahu, Ti si moj Gospodar, nema drugog boga osim Tebe. Ti si me stvorio i ja sam Tvoj rob.' },
    occasion: { en: 'Master supplication for forgiveness (Sayyid al-Istighfar)', sq: 'Lutja kryesore për falje (Sejjidul-Istigfar)', mk: 'Господарска молитва за прошка (Сејјидул-Истигфар)', tr: 'Bağışlanmanın efendisi duası', de: 'Meisterbittgebet um Vergebung', bs: 'Prvak dova za oprost' },
  },
  forgiveness_3: {
    translation: { en: 'My Lord, forgive me and accept my repentance. You are the Accepting of Repentance, the Merciful.', sq: 'Zoti im, më fal dhe ma prano pendimin. Ti je Pranuesi i pendimit, Mëshiruesi.', mk: 'Господару мој, прости ми и прими го моето покајание. Ти си Оној Кој прима покајание, Милостивиот.', tr: 'Rabbim, beni bağışla ve tevbemi kabul et. Şüphesiz Sen tevbeleri kabul eden, merhamet edensin.', de: 'Mein Herr, vergib mir und nimm meine Reue an. Du bist gewiss der Reue-Annehmende, der Barmherzige.', bs: 'Gospodaru moj, oprosti mi i primi moje pokajanje. Ti si Onaj Koji prima pokajanje i Milostivi.' },
    occasion: { en: 'Seeking forgiveness', sq: 'Kërkim faljeje', mk: 'Барање прошка', tr: 'Bağışlanma isteme', de: 'Um Vergebung bitten', bs: 'Traženje oprosta' },
  },
  guidance_1: {
    translation: { en: 'O Allah, guide me and direct me to the right path.', sq: 'O Allah, më udhëzo dhe më drejto në rrugën e drejtë.', mk: 'О Аллах, упати ме и насочи ме на вистинскиот пат.', tr: 'Allah’ım, bana hidayet ver ve beni doğru yola yönelt.', de: 'O Allah, leite mich und führe mich auf den rechten Weg.', bs: 'Allahu, uputi me i usmjeri me na pravi put.' },
    occasion: { en: 'Asking for guidance', sq: 'Kërkim udhëzimi', mk: 'Барање упатство', tr: 'Hidayet isteme', de: 'Um Rechtleitung bitten', bs: 'Traženje upute' },
  },
  guidance_2: {
    translation: { en: 'My Lord, increase me in knowledge.', sq: 'Zoti im, ma shto dijen.', mk: 'Господару мој, зголеми ми го знаењето.', tr: 'Rabbim, ilmimi artır.', de: 'Mein Herr, mehre mein Wissen.', bs: 'Gospodaru moj, povećaj mi znanje.' },
    occasion: { en: 'Seeking knowledge', sq: 'Kërkim dijeje', mk: 'Барање знаење', tr: 'İlim isteme', de: 'Um Wissen bitten', bs: 'Traženje znanja' },
  },
  guidance_3: {
    translation: { en: 'O Allah, I seek Your guidance by virtue of Your knowledge, and I seek ability by virtue of Your power.', sq: 'O Allah, kërkoj zgjedhjen Tënde me dijen Tënde dhe kërkoj fuqi me fuqinë Tënde.', mk: 'О Аллах, барам Твоја насока со Твоето знаење и барам способност со Твојата моќ.', tr: 'Allah’ım, ilminle Senden hayırlısını seçmeni isterim ve kudretinle güç talep ederim.', de: 'O Allah, ich suche Deine Führung kraft Deines Wissens und bitte um Fähigkeit kraft Deiner Macht.', bs: 'Allahu, tražim Tvoj odabir Tvojim znanjem i tražim snagu Tvojom moći.' },
    occasion: { en: 'Istikhara prayer - seeking guidance for decisions', sq: 'Namazi i istiharës - kërkim udhëzimi për vendime', mk: 'Истихара намаз - барање упатство за одлуки', tr: 'İstihare namazı - kararlar için hidayet isteme', de: 'Istikhara-Gebet – um Führung bei Entscheidungen', bs: 'Istihara namaz - traženje upute pri odlukama' },
  },
  daily_1: {
    translation: { en: 'In the name of Allah, I place my trust in Allah, there is no might and no power except with Allah.', sq: 'Me emrin e Allahut, mbështetem tek Allahu; nuk ka forcë e as fuqi përveçse me Allahun.', mk: 'Во името на Аллах, се потпирам на Аллах; нема сила ниту моќ освен со Аллах.', tr: 'Allah’ın adıyla; Allah’a tevekkül ettim. Güç ve kuvvet ancak Allah’ladır.', de: 'Im Namen Allahs. Ich vertraue auf Allah; es gibt keine Macht und keine Kraft außer durch Allah.', bs: 'U ime Allaha, oslonio sam se na Allaha; nema snage ni moći osim s Allahom.' },
    occasion: { en: 'When leaving home', sq: 'Kur del nga shtëpia', mk: 'Кога излегуваш од домот', tr: 'Evden çıkarken', de: 'Beim Verlassen des Hauses', bs: 'Pri izlasku iz kuće' },
  },
  daily_2: {
    translation: { en: 'O Allah, I seek refuge in You from evil and evil spirits.', sq: 'O Allah, kërkoj mbrojtje tek Ti nga e keqja dhe shpirtrat e këqij.', mk: 'О Аллах, барам засолниште кај Тебе од злото и злите духови.', tr: 'Allah’ım, kötülükten ve şeytanlardan Sana sığınırım.', de: 'O Allah, ich suche Zuflucht bei Dir vor dem Bösen und bösen Geistern.', bs: 'Allahu, utječem Ti se od zla i zlih šejtana.' },
    occasion: { en: 'When entering the restroom', sq: 'Kur hyn në tualet', mk: 'Кога влегуваш во тоалет', tr: 'Tuvalete girerken', de: 'Beim Betreten der Toilette', bs: 'Pri ulasku u toalet' },
  },
  daily_3: {
    translation: { en: 'All praise is due to Allah who removed harm from me and gave me well-being.', sq: 'I gjithë falënderimi i takon Allahut që e largoi dëmin prej meje dhe më dha shëndet.', mk: 'Сета благодарност Му припаѓа на Аллах Кој ја отстрани штетата од мене и ми даде благосостојба.', tr: 'Benden eziyeti gideren ve bana afiyet veren Allah’a hamdolsun.', de: 'Alles Lob gebührt Allah, Der mir das Übel genommen und mir Wohlergehen gegeben hat.', bs: 'Sva hvala pripada Allahu Koji je otklonio neugodnost od mene i dao mi dobrobit.' },
    occasion: { en: 'When leaving the restroom', sq: 'Kur del nga tualeti', mk: 'Кога излегуваш од тоалетот', tr: 'Tuvaletten çıkarken', de: 'Beim Verlassen der Toilette', bs: 'Pri izlasku iz toaleta' },
  },
  daily_4: {
    translation: { en: 'O Allah, bless me in what You have provided for me, and protect me from the punishment of the Fire.', sq: 'O Allah, më jep bereqet në atë që më ke furnizuar dhe më ruaj nga dënimi i Zjarrit.', mk: 'О Аллах, благослови го она со што ме снабди и заштити ме од казната на Огнот.', tr: 'Allah’ım, bana verdiklerinde bereket ver ve beni ateş azabından koru.', de: 'O Allah, segne mir, was Du mir gewährt hast, und bewahre mich vor der Strafe des Feuers.', bs: 'Allahu, podari mi bereket u onome čime si me opskrbio i sačuvaj me kazne Vatre.' },
    occasion: { en: 'After wearing clothes', sq: 'Pas veshjes së rrobave', mk: 'По облекување', tr: 'Elbise giydikten sonra', de: 'Nach dem Anziehen von Kleidung', bs: 'Nakon oblačenja odjeće' },
  },
  daily_5: {
    translation: { en: 'May Allah reward you with goodness.', sq: 'Allahu të shpërbleftë me të mira.', mk: 'Аллах нека те награди со добро.', tr: 'Allah seni hayırla mükafatlandırsın.', de: 'Möge Allah dich mit Gutem belohnen.', bs: 'Neka te Allah nagradi dobrim.' },
    occasion: { en: 'When thanking someone', sq: 'Kur falënderon dikë', mk: 'Кога му се заблагодаруваш на некого', tr: 'Birine teşekkür ederken', de: 'Wenn man sich bedankt', bs: 'Kada nekome zahvaljuješ' },
  },
};

const localize = (copy: LocalizedCopy, language: SupportedLanguage) => copy[language] ?? copy.en;

export const getLocalizedDuaCategories = (language: SupportedLanguage): DuaCategoryInfo[] =>
  DUA_CATEGORIES.map((category) => ({
    ...category,
    name: localize(DUA_CATEGORY_COPY[category.id].name, language),
    description: localize(DUA_CATEGORY_COPY[category.id].description, language),
  }));

// Not shown: scholars grade the first, third and fourth weak and the second hasan. The app shows only sahih.
const NOT_SAHIH = ['eating_2', 'eating_3', 'daily_3', 'daily_4'];

const SOURCES: Record<string, Record<SupportedLanguage, string>> = {
  Quran: { en: 'Quran', sq: 'Kurani', mk: 'Куран', tr: "Kur'an", de: 'Quran', bs: "Kur'an" },
  Bukhari: { en: 'Bukhari', sq: 'Buhariu', mk: 'Бухари', tr: 'Buhârî', de: 'Buchari', bs: 'Buharija' },
  Muslim: { en: 'Muslim', sq: 'Muslimi', mk: 'Муслим', tr: 'Müslim', de: 'Muslim', bs: 'Muslim' },
  'Abu Dawud': { en: 'Abu Dawud', sq: 'Ebu Davudi', mk: 'Ебу Давуд', tr: 'Ebû Dâvûd', de: 'Abu Dawud', bs: 'Ebu Davud' },
  'Ibn Majah': { en: 'Ibn Majah', sq: 'Ibën Maxhe', mk: 'Ибн Маџе', tr: 'İbn Mâce', de: 'Ibn Madscha', bs: 'Ibn Madže' },
  'At-Tirmidhi': { en: 'At-Tirmidhi', sq: 'Tirmidhiu', mk: 'Тирмизи', tr: 'Tirmizî', de: 'At-Tirmidhi', bs: 'Tirmizi' },
};
/** "Bukhari & Muslim" and "Quran 43:13" with the names as each language writes them. */
const localizeSource = (source: string, language: SupportedLanguage) =>
  source.split(' & ').map((part) => {
    const [, name = '', verse = ''] = /^(.*?)( \d+:\d+)?$/.exec(part)!;
    return `${SOURCES[name][language]}${verse}`;
  }).join(' & ');

export const getLocalizedDuas = (language: SupportedLanguage): (Dua & { category: DuaCategory })[] =>
  DUAS.filter((dua) => !NOT_SAHIH.includes(dua.id)).map((dua) => ({
    ...dua,
    translation: localize(DUA_COPY[dua.id].translation, language),
    occasion: localize(DUA_COPY[dua.id].occasion, language),
    source: dua.source && localizeSource(dua.source, language),
  }));

/** The same dua all day, a different one tomorrow. */
export const duaOfTheDay = (dateKey: string, language: SupportedLanguage) => {
  const duas = getLocalizedDuas(language);
  return duas[Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86400000) % duas.length];
};
