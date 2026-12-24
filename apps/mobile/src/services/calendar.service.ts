/**
 * ImaanRising - Islamic Calendar Service
 * 
 * Handles Hijri date conversion and Islamic events.
 * Uses the Aladhan API for accurate conversions.
 */

import { API_URLS } from '@/src/constants';
import type { SupportedLanguage } from '@/src/types';

// ============================================
// Types
// ============================================

export interface HijriDateInfo {
  day: number;
  month: number;
  monthName: string;
  monthNameAr: string;
  year: number;
  designation: string;
  holidays: string[];
}

export interface IslamicEvent {
  name: string;
  arabicName: string;
  date: string; // Hijri date string
  description: string;
  type: 'holiday' | 'observance' | 'historical';
}

interface ParsedIslamicEventDate {
  day: number;
  month: number;
}

// ============================================
// Hijri Months
// ============================================

export const HIJRI_MONTHS = [
  { number: 1, name: 'Muharram', arabicName: 'محرم' },
  { number: 2, name: 'Safar', arabicName: 'صفر' },
  { number: 3, name: 'Rabi al-Awwal', arabicName: 'ربيع الأول' },
  { number: 4, name: 'Rabi al-Thani', arabicName: 'ربيع الثاني' },
  { number: 5, name: 'Jumada al-Awwal', arabicName: 'جمادى الأولى' },
  { number: 6, name: 'Jumada al-Thani', arabicName: 'جمادى الثانية' },
  { number: 7, name: 'Rajab', arabicName: 'رجب' },
  { number: 8, name: 'Shaban', arabicName: 'شعبان' },
  { number: 9, name: 'Ramadan', arabicName: 'رمضان' },
  { number: 10, name: 'Shawwal', arabicName: 'شوال' },
  { number: 11, name: 'Dhul Qadah', arabicName: 'ذو القعدة' },
  { number: 12, name: 'Dhul Hijjah', arabicName: 'ذو الحجة' },
];

const HIJRI_MONTH_NAMES: Record<SupportedLanguage, string[]> = {
  en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'],
  sq: ['Muharrem', 'Safar', 'Rebiul-Evvel', 'Rebiul-Ahir', 'Xhumadel-Ula', 'Xhumadel-Ahire', 'Rexheb', 'Shaban', 'Ramazan', 'Shevval', 'Dhul-Kade', 'Dhul-Hixhe'],
  mk: ['Мухарем', 'Сафер', 'Раби ел-Еввел', 'Раби ел-Ахир', 'Џумадел-Ула', 'Џумадел-Ахира', 'Реџеб', 'Шабан', 'Рамазан', 'Шеввал', 'Зул-Каде', 'Зул-Хиџџе'],
  tr: ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'],
  de: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi ath-Thani', 'Dschumada al-Ula', 'Dschumada ath-Thania', 'Radschab', 'Schaban', 'Ramadan', 'Schawwal', 'Dhul Qadah', 'Dhul Hijjah'],
  bs: ['Muharrem', 'Safer', 'Rebiu-l-evvel', 'Rebiu-l-ahir', 'Džumade-l-ula', 'Džumade-l-uhra', 'Redžeb', 'Šaban', 'Ramazan', 'Ševval', "Zu-l-ka'de", 'Zu-l-hidždže'],
};

// ============================================
// Islamic Events
// ============================================

export const ISLAMIC_EVENTS: IslamicEvent[] = [
  // Muharram
  { name: 'Islamic New Year', arabicName: 'رأس السنة الهجرية', date: '1 Muharram', description: 'First day of the Islamic calendar', type: 'holiday' },
  { name: 'Day of Ashura', arabicName: 'يوم عاشوراء', date: '10 Muharram', description: 'Day of fasting commemorating various events', type: 'observance' },
  
  // Rabi al-Awwal
  { name: 'Mawlid al-Nabi', arabicName: 'المولد النبوي', date: '12 Rabi al-Awwal', description: 'Birthday of Prophet Muhammad (peace be upon him)', type: 'holiday' },
  
  // Rajab
  { name: 'Isra and Miraj', arabicName: 'الإسراء والمعراج', date: '27 Rajab', description: 'Night Journey and Ascension of the Prophet', type: 'observance' },
  
  // Shaban
  { name: 'Laylat al-Bara\'ah', arabicName: 'ليلة البراءة', date: '15 Shaban', description: 'Night of Forgiveness', type: 'observance' },
  
  // Ramadan
  { name: 'First Day of Ramadan', arabicName: 'أول يوم رمضان', date: '1 Ramadan', description: 'Beginning of the fasting month', type: 'holiday' },
  { name: 'Laylat al-Qadr', arabicName: 'ليلة القدر', date: '27 Ramadan', description: 'Night of Decree - most likely on odd nights of last 10 days', type: 'observance' },
  
  // Shawwal
  { name: 'Eid al-Fitr', arabicName: 'عيد الفطر', date: '1 Shawwal', description: 'Festival of Breaking the Fast', type: 'holiday' },
  
  // Dhul Hijjah
  { name: 'Day of Arafah', arabicName: 'يوم عرفة', date: '9 Dhul Hijjah', description: 'Most important day of Hajj', type: 'observance' },
  { name: 'Eid al-Adha', arabicName: 'عيد الأضحى', date: '10 Dhul Hijjah', description: 'Festival of Sacrifice', type: 'holiday' },
];

const LOCALIZED_EVENTS: Record<string, { name: Record<SupportedLanguage, string>; description: Record<SupportedLanguage, string> }> = {
  'Islamic New Year': {
    name: { en: 'Islamic New Year', sq: 'Viti i Ri Islam', mk: 'Исламска Нова Година', tr: 'Hicri Yeni Yıl', de: 'Islamisches Neujahr', bs: 'Islamska Nova godina' },
    description: { en: 'First day of the Islamic calendar', sq: 'Dita e parë e kalendarit islam', mk: 'Прв ден од исламскиот календар', tr: 'İslami takvimin ilk günü', de: 'Erster Tag des islamischen Kalenders', bs: 'Prvi dan islamskog kalendara' },
  },
  'Day of Ashura': {
    name: { en: 'Day of Ashura', sq: 'Dita e Ashures', mk: 'Денот на Ашура', tr: 'Aşure Günü', de: 'Tag von Aschura', bs: 'Dan Ašure' },
    description: { en: 'Day of fasting commemorating various events', sq: 'Ditë agjërimi që përkujton ngjarje të ndryshme', mk: 'Ден на пост што потсетува на разни настани', tr: 'Çeşitli olayların anıldığı oruç günü', de: 'Fastentag zum Gedenken an verschiedene Ereignisse', bs: 'Dan posta koji podsjeća na različite događaje' },
  },
  'Mawlid al-Nabi': {
    name: { en: 'Mawlid al-Nabi', sq: 'Mevludi i Pejgamberit', mk: 'Мевлид ен-Неби', tr: 'Mevlid Kandili', de: 'Mawlid an-Nabi', bs: 'Mevlud' },
    description: { en: 'Birthday of Prophet Muhammad (peace be upon him)', sq: 'Ditëlindja e Profetit Muhamed (paqja qoftë mbi të)', mk: 'Раѓањето на Пратеникот Мухамед (мир над него)', tr: 'Peygamber Muhammed’in doğumu', de: 'Geburt des Propheten Muhammad (Friede sei mit ihm)', bs: 'Rođenje poslanika Muhammeda, sallallahu alejhi ve sellem' },
  },
  'Isra and Miraj': {
    name: { en: 'Isra and Miraj', sq: 'Isra dhe Miraxh', mk: 'Исра и Мираџ', tr: 'İsra ve Miraç', de: 'Isra und Miradsch', bs: 'Isra i Miradž' },
    description: { en: 'Night Journey and Ascension of the Prophet', sq: 'Udhëtimi i natës dhe ngritja e Profetit', mk: 'Ноќното патување и вознесението на Пратеникот', tr: 'Peygamberin gece yolculuğu ve yükselişi', de: 'Nachtreise und Himmelfahrt des Propheten', bs: 'Noćno putovanje i uzašašće Poslanika' },
  },
  "Laylat al-Bara'ah": {
    name: { en: "Laylat al-Bara'ah", sq: 'Nata e Beraetit', mk: 'Лејлету-л-Берает', tr: 'Berat Gecesi', de: 'Lailat al-Bara’a', bs: 'Lejletu-l-Berat' },
    description: { en: 'Night of Forgiveness', sq: 'Nata e faljes', mk: 'Ноќ на прошка', tr: 'Bağışlanma gecesi', de: 'Nacht der Vergebung', bs: 'Noć oprosta' },
  },
  'First Day of Ramadan': {
    name: { en: 'First Day of Ramadan', sq: 'Dita e Parë e Ramazanit', mk: 'Прв Ден на Рамазан', tr: 'Ramazan’ın İlk Günü', de: 'Erster Tag des Ramadan', bs: 'Prvi dan Ramazana' },
    description: { en: 'Beginning of the fasting month', sq: 'Fillimi i muajit të agjërimit', mk: 'Почеток на месецот на постот', tr: 'Oruç ayının başlangıcı', de: 'Beginn des Fastenmonats', bs: 'Početak mjeseca posta' },
  },
  'Laylat al-Qadr': {
    name: { en: 'Laylat al-Qadr', sq: 'Nata e Kadrit', mk: 'Лејлету-л-Кадр', tr: 'Kadir Gecesi', de: 'Lailat al-Qadr', bs: 'Lejletu-l-Kadr' },
    description: { en: 'Night of Decree - most likely on odd nights of last 10 days', sq: 'Nata e caktimit - më së shumti në netët teke të 10 ditëve të fundit', mk: 'Ноќ на одредбата - најверојатно во непарните ноќи од последните 10 дена', tr: 'Kadir gecesi - son on gecenin tek gecelerinde aranır', de: 'Nacht der Bestimmung - meist in den ungeraden Nächten der letzten zehn Tage', bs: 'Noć odredbe - najčešće u neparnim noćima zadnjih deset dana' },
  },
  'Eid al-Fitr': {
    name: { en: 'Eid al-Fitr', sq: 'Bajrami i Fitrit', mk: 'Рамазан Бајрам', tr: 'Ramazan Bayramı', de: 'Fest des Fastenbrechens', bs: 'Ramazanski bajram' },
    description: { en: 'Festival of Breaking the Fast', sq: 'Festa e përfundimit të agjërimit', mk: 'Празник на прекинувањето на постот', tr: 'Oruç bayramı', de: 'Fest des Fastenbrechens', bs: 'Praznik prekida posta' },
  },
  'Day of Arafah': {
    name: { en: 'Day of Arafah', sq: 'Dita e Arafatit', mk: 'Денот на Арафат', tr: 'Arefe Günü', de: 'Tag von Arafah', bs: 'Dan Arefata' },
    description: { en: 'Most important day of Hajj', sq: 'Dita më e rëndësishme e Haxhit', mk: 'Најважниот ден на Хаџот', tr: 'Haccın en önemli günü', de: 'Wichtigster Tag des Hadsch', bs: 'Najvažniji dan hadža' },
  },
  'Eid al-Adha': {
    name: { en: 'Eid al-Adha', sq: 'Kurban Bajrami', mk: 'Курбан Бајрам', tr: 'Kurban Bayramı', de: 'Opferfest', bs: 'Kurban-bajram' },
    description: { en: 'Festival of Sacrifice', sq: 'Festa e kurbanit', mk: 'Празник на жртвата', tr: 'Kurban bayramı', de: 'Fest des Opfers', bs: 'Praznik žrtve' },
  },
};

// ============================================
// API Functions
// ============================================

/**
 * Convert Gregorian date to Hijri
 */
export const gregorianToHijri = async (date: Date): Promise<HijriDateInfo> => {
  try {
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    
    const response = await fetch(
      `${API_URLS.PRAYER_TIMES}/gToH/${day}-${month}-${year}`
    );
    
    const data = await response.json();
    
    if (data.code === 200 && data.data?.hijri) {
      const hijri = data.data.hijri;
      return {
        day: parseInt(hijri.day),
        month: parseInt(hijri.month.number),
        monthName: hijri.month.en,
        monthNameAr: hijri.month.ar,
        year: parseInt(hijri.year),
        designation: hijri.designation.expanded,
        holidays: hijri.holidays || [],
      };
    }
    
    throw new Error('Invalid response from API');
  } catch (error) {
    console.error('[ImaanRising] Hijri conversion failed:', error);
    // Return approximate calculation as fallback
    return approximateHijriDate(date);
  }
};

const parseIslamicEventDate = (eventDate: string): ParsedIslamicEventDate | null => {
  const match = eventDate.match(/^(\d+)\s+(.+)$/);
  if (!match) {
    return null;
  }

  const day = parseInt(match[1], 10);
  const monthName = match[2];
  const month = HIJRI_MONTHS.findIndex((item) => item.name === monthName) + 1;

  if (!day || month <= 0) {
    return null;
  }

  return { day, month };
};

const parseGregorianApiDate = (value: string): Date => {
  const [day, month, year] = value.split('-').map((part) => parseInt(part, 10));
  return new Date(year, month - 1, day);
};

const normalizeToStartOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const getDayDifference = (from: Date, to: Date): number => {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.round((normalizeToStartOfDay(to).getTime() - normalizeToStartOfDay(from).getTime()) / millisecondsPerDay);
};

const hijriToGregorian = async (day: number, month: number, year: number): Promise<Date> => {
  const response = await fetch(`${API_URLS.PRAYER_TIMES}/hToG/${day}-${month}-${year}`);
  const data = await response.json();

  if (data.code === 200 && data.data?.gregorian?.date) {
    return parseGregorianApiDate(data.data.gregorian.date);
  }

  throw new Error('Invalid response from Hijri conversion API');
};

/**
 * Approximate Hijri date calculation (fallback)
 * Note: This is an approximation and may be off by 1-2 days
 */
export const approximateHijriDate = (gregorianDate: Date): HijriDateInfo => {
  // Hijri epoch: July 16, 622 CE (Julian) / July 19, 622 CE (Gregorian)
  const HIJRI_EPOCH = new Date(622, 6, 19).getTime();
  const LUNAR_MONTH = 29.530588853; // Average lunar month in days
  const LUNAR_YEAR = LUNAR_MONTH * 12;
  
  const diffDays = (gregorianDate.getTime() - HIJRI_EPOCH) / (1000 * 60 * 60 * 24);
  const hijriYear = Math.floor(diffDays / LUNAR_YEAR) + 1;
  const daysIntoYear = diffDays % LUNAR_YEAR;
  const hijriMonth = Math.floor(daysIntoYear / LUNAR_MONTH) + 1;
  const hijriDay = Math.floor(daysIntoYear % LUNAR_MONTH) + 1;
  
  const monthInfo = HIJRI_MONTHS[Math.min(hijriMonth - 1, 11)];
  
  return {
    day: hijriDay,
    month: monthInfo.number,
    monthName: monthInfo.name,
    monthNameAr: monthInfo.arabicName,
    year: hijriYear,
    designation: 'Anno Hegirae',
    holidays: [],
  };
};

/**
 * Get Hijri calendar for a month
 */
export const getHijriCalendar = async (
  hijriMonth: number,
  hijriYear: number
): Promise<{ gregorianDate: Date; hijriDay: number; isHoliday: boolean }[]> => {
  try {
    const response = await fetch(
      `${API_URLS.PRAYER_TIMES}/hToGCalendar/${hijriMonth}/${hijriYear}`
    );
    
    const data = await response.json();
    
    if (data.code === 200 && data.data) {
      return data.data.map((item: any) => ({
        gregorianDate: new Date(item.gregorian.date),
        hijriDay: parseInt(item.hijri.day),
        isHoliday: (item.hijri.holidays?.length || 0) > 0,
      }));
    }
    
    throw new Error('Invalid response from API');
  } catch (error) {
    console.error('[ImaanRising] Failed to get Hijri calendar:', error);
    return [];
  }
};

/**
 * Get upcoming Islamic events
 */
export const getUpcomingEvents = async (
  currentHijriDay: number,
  currentHijriMonth: number,
  currentHijriYear: number,
  limit: number = 5,
  fromDate: Date = new Date()
): Promise<(IslamicEvent & { daysUntil: number })[]> => {
  const upcoming: (IslamicEvent & { daysUntil: number })[] = [];

  for (const event of ISLAMIC_EVENTS) {
    const parsed = parseIslamicEventDate(event.date);

    if (!parsed) {
      continue;
    }

    const hasPassedThisHijriYear =
      parsed.month < currentHijriMonth ||
      (parsed.month === currentHijriMonth && parsed.day < currentHijriDay);

    let targetYear = hasPassedThisHijriYear ? currentHijriYear + 1 : currentHijriYear;

    try {
      let targetDate = await hijriToGregorian(parsed.day, parsed.month, targetYear);
      let daysUntil = getDayDifference(fromDate, targetDate);

      if (daysUntil < 0) {
        targetYear += 1;
        targetDate = await hijriToGregorian(parsed.day, parsed.month, targetYear);
        daysUntil = getDayDifference(fromDate, targetDate);
      }

      if (daysUntil >= 0) {
        upcoming.push({ ...event, daysUntil });
      }
    } catch (error) {
      console.error('[ImaanRising] Failed to resolve upcoming Islamic event date:', error);
    }
  }

  return upcoming
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, limit);
};

/**
 * Check if today has any Islamic events
 */
export const getTodayEvents = (hijriDay: number, hijriMonth: number): IslamicEvent[] => {
  return ISLAMIC_EVENTS.filter((event) => {
    const parsed = parseIslamicEventDate(event.date);
    return parsed?.day === hijriDay && parsed.month === hijriMonth;
  });
};

/**
 * Format Hijri date for display
 */
export const formatHijriDate = (hijri: HijriDateInfo, format: 'short' | 'long' = 'long'): string => {
  if (format === 'short') {
    return `${hijri.day} ${hijri.monthName.substring(0, 3)} ${hijri.year}`;
  }
  return `${hijri.day} ${hijri.monthName} ${hijri.year} AH`;
};

export const getHijriMonths = (language: SupportedLanguage) =>
  HIJRI_MONTHS.map((month, index) => ({
    ...month,
    name: HIJRI_MONTH_NAMES[language][index] ?? month.name,
  }));

export const getLocalizedIslamicEvents = (language: SupportedLanguage): IslamicEvent[] =>
  ISLAMIC_EVENTS.map((event) => ({
    ...event,
    name: LOCALIZED_EVENTS[event.name]?.name[language] ?? event.name,
    description: LOCALIZED_EVENTS[event.name]?.description[language] ?? event.description,
  }));

/**
 * Get blessed days information
 */
export const getBlessedDays = (language: SupportedLanguage = 'en'): { day: string; description: string }[] => [
  {
    day: { en: 'Monday & Thursday', sq: 'E Hënë & E Enjte', mk: 'Понеделник и Четврток', tr: 'Pazartesi ve Perşembe', de: 'Montag & Donnerstag', bs: 'Ponedjeljak i četvrtak' }[language],
    description: { en: 'Sunnah fasting days - deeds are presented to Allah', sq: 'Ditë sunneti të agjërimit - veprat paraqiten tek Allahu', mk: 'Суннет денови за пост - делата се издигнуваат кај Аллах', tr: 'Sünnet oruç günleri - ameller Allah’a arz edilir', de: 'Sunnah-Fastentage – die Taten werden Allah vorgelegt', bs: 'Sunnet dani posta - djela se izlažu Allahu' }[language],
  },
  {
    day: { en: 'White Days (13-15)', sq: 'Ditët e Bardha (13-15)', mk: 'Белите Денови (13-15)', tr: 'Eyyam-ı Biyz (13-15)', de: 'Weiße Tage (13-15)', bs: 'Bijeli dani (13-15)' }[language],
    description: { en: 'Ayyam al-Bid - fasting on 13th, 14th, 15th of each Hijri month', sq: 'Ejjamul-Bid - agjërim më 13, 14 dhe 15 të çdo muaji hënor', mk: 'Ејјамул-Бид - пост на 13, 14 и 15 ден од секој хиџретски месец', tr: 'Her hicri ayın 13, 14 ve 15. günlerinde oruç', de: 'Fasten am 13., 14. und 15. jedes Hidschri-Monats', bs: 'Post 13., 14. i 15. dana svakog hidžretskog mjeseca' }[language],
  },
  {
    day: { en: 'Day of Arafah', sq: 'Dita e Arafatit', mk: 'Денот на Арафат', tr: 'Arefe Günü', de: 'Tag von Arafah', bs: 'Dan Arefata' }[language],
    description: { en: '9th Dhul Hijjah - expiates sins of past and coming year', sq: '9 Dhul-Hixhe - shlyen mëkatet e vitit të kaluar dhe atij që vjen', mk: '9 Зул-Хиџџе - ги брише гревовите од минатата и идната година', tr: '9 Zilhicce - geçmiş ve gelecek yılın günahlarına kefaret olur', de: '9. Dhul Hijjah – sühnt Sünden des vergangenen und kommenden Jahres', bs: '9. zul-hidždže - briše grijehe prošle i naredne godine' }[language],
  },
  {
    day: { en: 'Ashura (10th Muharram)', sq: 'Ashura (10 Muharrem)', mk: 'Ашура (10 Мухарем)', tr: 'Aşure (10 Muharrem)', de: 'Aschura (10. Muharram)', bs: 'Ašura (10. Muharrem)' }[language],
    description: { en: 'Day of fasting - expiates sins of past year', sq: 'Ditë agjërimi - shlyen mëkatet e vitit të kaluar', mk: 'Ден на пост - ги брише гревовите од минатата година', tr: 'Oruç günü - geçmiş yılın günahlarına kefaret olur', de: 'Fastentag – sühnt Sünden des vergangenen Jahres', bs: 'Dan posta - briše grijehe prošle godine' }[language],
  },
  {
    day: { en: 'Ramadan', sq: 'Ramazani', mk: 'Рамазан', tr: 'Ramazan', de: 'Ramadan', bs: 'Ramazan' }[language],
    description: { en: 'Obligatory fasting month with multiplied rewards', sq: 'Muaji obligativ i agjërimit me shpërblime të shumëfishuara', mk: 'Задолжителен месец на пост со повеќекратни награди', tr: 'Sevapların katlandığı farz oruç ayı', de: 'Verpflichtender Fastenmonat mit vervielfachten Belohnungen', bs: 'Obavezni mjesec posta sa višestrukim nagradama' }[language],
  },
  {
    day: { en: 'Last 10 Nights', sq: '10 Netët e Fundit', mk: 'Последните 10 Ноќи', tr: 'Son 10 Gece', de: 'Letzte 10 Nächte', bs: 'Posljednjih 10 noći' }[language],
    description: { en: 'Most blessed nights of Ramadan including Laylat al-Qadr', sq: 'Netët më të bekuara të Ramazanit përfshirë Natën e Kadrit', mk: 'Најблагословените ноќи на Рамазан, вклучувајќи ја Лејлету-л-Кадр', tr: 'Kadir Gecesi dahil Ramazan’ın en bereketli geceleri', de: 'Die gesegnetsten Nächte des Ramadan einschließlich Lailat al-Qadr', bs: 'Najblagoslovljenije noći Ramazana, uključujući Lejletu-l-Kadr' }[language],
  },
];
