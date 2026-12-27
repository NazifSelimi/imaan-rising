/**
 * Dates in words. The names live here because browsers and phones do not know every language: Chrome has no
 * Albanian or Macedonian and silently answers in English.
 */
interface Names { months: string; short: string; days: string; shortDays: string }

// Months from January, days from Sunday.
const NAMES: Record<string, Names> = {
  en: {
    months: 'January February March April May June July August September October November December',
    short: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec',
    days: 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday',
    shortDays: 'Sun Mon Tue Wed Thu Fri Sat',
  },
  sq: {
    months: 'janar shkurt mars prill maj qershor korrik gusht shtator tetor nëntor dhjetor',
    short: 'jan shk mar pri maj qer korr gush sht tet nën dhj',
    days: 'e_diel e_hënë e_martë e_mërkurë e_enjte e_premte e_shtunë',
    shortDays: 'die hën mar mër enj pre sht',
  },
  mk: {
    months: 'јануари февруари март април мај јуни јули август септември октомври ноември декември',
    short: 'јан фев мар апр мај јун јул авг сеп окт ное дек',
    days: 'недела понеделник вторник среда четврток петок сабота',
    shortDays: 'нед пон вто сре чет пет саб',
  },
  tr: {
    months: 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık',
    short: 'Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara',
    days: 'Pazar Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi',
    shortDays: 'Paz Pzt Sal Çar Per Cum Cmt',
  },
  de: {
    months: 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember',
    short: 'Jan. Feb. März Apr. Mai Juni Juli Aug. Sept. Okt. Nov. Dez.',
    days: 'Sonntag Montag Dienstag Mittwoch Donnerstag Freitag Samstag',
    shortDays: 'So Mo Di Mi Do Fr Sa',
  },
  bs: {
    months: 'januar februar mart april maj juni juli august septembar oktobar novembar decembar',
    short: 'jan feb mar apr maj jun jul aug sep okt nov dec',
    days: 'nedjelja ponedjeljak utorak srijeda četvrtak petak subota',
    shortDays: 'ned pon uto sri čet pet sub',
  },
};

export interface DateParts {
  weekday?: 'long' | 'short';
  day?: 'numeric';
  month?: 'long' | 'short';
  year?: 'numeric';
}

/** A date key as text, in the reader's language and never shifted by the phone's time zone. */
export function dateText(dateKey: string, language: string, parts: DateParts): string {
  const names = NAMES[language] ?? NAMES.en;
  const date = new Date(`${dateKey}T12:00:00Z`);
  const pick = (list: string, index: number) => list.split(' ')[index].replace('_', ' ');
  const weekday = parts.weekday && pick(parts.weekday === 'long' ? names.days : names.shortDays, date.getUTCDay());
  const day = parts.day && `${date.getUTCDate()}${language === 'de' || language === 'bs' ? '.' : ''}`;
  const month = parts.month && pick(parts.month === 'long' ? names.months : names.short, date.getUTCMonth());
  const rest = [day, month, parts.year && date.getUTCFullYear()].filter(Boolean).join(' ');
  const text = language === 'tr' ? [rest, weekday].filter(Boolean).join(' ') : [weekday, rest].filter(Boolean).join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
