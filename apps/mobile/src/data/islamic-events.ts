import { hijriOf, gregorianOf, daysBetween } from '@/src/lib/hijri';
import type { SupportedLanguage } from '@/src/types';

const TEXTS: Record<string, { name: Record<SupportedLanguage, string>; description: Record<SupportedLanguage, string> }> = {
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

export interface IslamicEvent {
  id: string;
  arabicName: string;
  month: number;
  day: number;
}
const EVENTS: IslamicEvent[] = [
  { id: "Islamic New Year", arabicName: 'رأس السنة الهجرية', month: 1, day: 1 },
  { id: "Day of Ashura", arabicName: 'يوم عاشوراء', month: 1, day: 10 },
  { id: "Mawlid al-Nabi", arabicName: 'المولد النبوي', month: 3, day: 12 },
  { id: "Isra and Miraj", arabicName: 'الإسراء والمعراج', month: 7, day: 27 },
  { id: "Laylat al-Bara'ah", arabicName: 'ليلة البراءة', month: 8, day: 15 },
  { id: "First Day of Ramadan", arabicName: 'أول يوم رمضان', month: 9, day: 1 },
  { id: "Laylat al-Qadr", arabicName: 'ليلة القدر', month: 9, day: 27 },
  { id: "Eid al-Fitr", arabicName: 'عيد الفطر', month: 10, day: 1 },
  { id: "Day of Arafah", arabicName: 'يوم عرفة', month: 12, day: 9 },
  { id: "Eid al-Adha", arabicName: 'عيد الأضحى', month: 12, day: 10 },
];

export const eventText = (id: string, language: SupportedLanguage) => ({
  name: TEXTS[id].name[language],
  description: TEXTS[id].description[language],
});

/** Every event of the coming Hijri year, nearest first. */
export const upcomingEvents = (today: string, adjust = 0) => {
  const now = hijriOf(today, adjust);
  if (!now) return [];
  return EVENTS.flatMap((event) => {
    for (const year of [now.year, now.year + 1]) {
      const dateKey = gregorianOf({ year, month: event.month, day: event.day }, adjust);
      if (dateKey && dateKey >= today) return [{ ...event, dateKey, days: daysBetween(today, dateKey) }];
    }
    return [];
  }).sort((a, b) => a.days - b.days);
};
export const HIJRI_MONTHS_ARABIC = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الثانية', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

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
