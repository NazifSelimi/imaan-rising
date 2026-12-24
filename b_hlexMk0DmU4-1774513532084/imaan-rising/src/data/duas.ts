/**
 * ImaanRising - Duas Collection Data
 * 
 * Collection of authentic duas from Quran and Sunnah organized by category.
 */

import type { Dua } from '../types';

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

export const getDuasByCategory = (category: DuaCategory): Dua[] => {
  return DUAS.filter((dua) => dua.category === category);
};
