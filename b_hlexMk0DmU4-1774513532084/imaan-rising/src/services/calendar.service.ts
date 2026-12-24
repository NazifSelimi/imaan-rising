/**
 * ImaanRising - Islamic Calendar Service
 * 
 * Handles Hijri date conversion and Islamic events.
 * Uses the Aladhan API for accurate conversions.
 */

import { API_URLS } from '@/src/constants';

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
  currentHijriMonth: number,
  currentHijriYear: number,
  limit: number = 5
): Promise<(IslamicEvent & { daysUntil: number })[]> => {
  const upcoming: (IslamicEvent & { daysUntil: number })[] = [];
  
  // Simple calculation - in production, use proper date comparison
  for (const event of ISLAMIC_EVENTS) {
    const [dayStr, monthName] = event.date.split(' ');
    const eventDay = parseInt(dayStr);
    const eventMonth = HIJRI_MONTHS.findIndex((m) => m.name === monthName) + 1;
    
    if (eventMonth > 0) {
      // Rough calculation of days until event
      let monthsUntil = eventMonth - currentHijriMonth;
      if (monthsUntil < 0) monthsUntil += 12;
      
      const daysUntil = monthsUntil * 30 + eventDay;
      
      if (daysUntil > 0 || (daysUntil >= 0 && eventDay >= 1)) {
        upcoming.push({ ...event, daysUntil });
      }
    }
  }
  
  // Sort by days until and limit
  return upcoming
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, limit);
};

/**
 * Check if today has any Islamic events
 */
export const getTodayEvents = (hijriDay: number, hijriMonth: number): IslamicEvent[] => {
  const monthName = HIJRI_MONTHS[hijriMonth - 1]?.name;
  
  return ISLAMIC_EVENTS.filter((event) => {
    const [dayStr, eventMonthName] = event.date.split(' ');
    return parseInt(dayStr) === hijriDay && eventMonthName === monthName;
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

/**
 * Get blessed days information
 */
export const getBlessedDays = (): { day: string; description: string }[] => [
  { day: 'Monday & Thursday', description: 'Sunnah fasting days - deeds are presented to Allah' },
  { day: 'White Days (13-15)', description: 'Ayyam al-Bid - fasting on 13th, 14th, 15th of each Hijri month' },
  { day: 'Day of Arafah', description: '9th Dhul Hijjah - expiates sins of past and coming year' },
  { day: 'Ashura (10th Muharram)', description: 'Day of fasting - expiates sins of past year' },
  { day: 'Ramadan', description: 'Obligatory fasting month with multiplied rewards' },
  { day: 'Last 10 Nights', description: 'Most blessed nights of Ramadan including Laylat al-Qadr' },
];
