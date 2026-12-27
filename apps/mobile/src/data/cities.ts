import type { CalculationMethod, SupportedLanguage, UserLocation } from '@/src/types';

const COUNTRY_NAMES: Record<string, Record<SupportedLanguage, string>> = {
  'North Macedonia': { en: 'North Macedonia', sq: 'Maqedonia e Veriut', mk: 'Северна Македонија', tr: 'Kuzey Makedonya', de: 'Nordmazedonien', bs: 'Sjeverna Makedonija' },
  Kosovo: { en: 'Kosovo', sq: 'Kosova', mk: 'Косово', tr: 'Kosova', de: 'Kosovo', bs: 'Kosovo' },
  Albania: { en: 'Albania', sq: 'Shqipëria', mk: 'Албанија', tr: 'Arnavutluk', de: 'Albanien', bs: 'Albanija' },
  Turkey: { en: 'Turkey', sq: 'Turqia', mk: 'Турција', tr: 'Türkiye', de: 'Türkei', bs: 'Turska' },
  Germany: { en: 'Germany', sq: 'Gjermania', mk: 'Германија', tr: 'Almanya', de: 'Deutschland', bs: 'Njemačka' },
  Bosnia: { en: 'Bosnia', sq: 'Bosnja', mk: 'Босна', tr: 'Bosna', de: 'Bosnien', bs: 'Bosna' },
  Austria: { en: 'Austria', sq: 'Austria', mk: 'Австрија', tr: 'Avusturya', de: 'Österreich', bs: 'Austrija' },
  Switzerland: { en: 'Switzerland', sq: 'Zvicra', mk: 'Швајцарија', tr: 'İsviçre', de: 'Schweiz', bs: 'Švicarska' },
  'Saudi Arabia': { en: 'Saudi Arabia', sq: 'Arabia Saudite', mk: 'Саудиска Арабија', tr: 'Suudi Arabistan', de: 'Saudi-Arabien', bs: 'Saudijska Arabija' },
};
export const countryName = (country: string, language: SupportedLanguage) => COUNTRY_NAMES[country]?.[language] ?? country;

const CITY_ROWS: [string, string, string, number, number, string, CalculationMethod][] = [
  ['Skopje', 'North Macedonia', 'MK', 41.9981, 21.4254, 'Europe/Skopje', 3],
  ['Gostivar', 'North Macedonia', 'MK', 41.7968, 20.9082, 'Europe/Skopje', 3],
  ['Tetovo', 'North Macedonia', 'MK', 42.0097, 20.9716, 'Europe/Skopje', 3],
  ['Kumanovo', 'North Macedonia', 'MK', 42.1322, 21.7144, 'Europe/Skopje', 3],
  ['Ohrid', 'North Macedonia', 'MK', 41.1231, 20.8016, 'Europe/Skopje', 3],
  ['Struga', 'North Macedonia', 'MK', 41.1770, 20.6778, 'Europe/Skopje', 3],
  ['Bitola', 'North Macedonia', 'MK', 41.0314, 21.3347, 'Europe/Skopje', 3],
  ['Kicevo', 'North Macedonia', 'MK', 41.5127, 20.9586, 'Europe/Skopje', 3],
  ['Pristina', 'Kosovo', 'XK', 42.6629, 21.1655, 'Europe/Belgrade', 3],
  ['Prizren', 'Kosovo', 'XK', 42.2139, 20.7397, 'Europe/Belgrade', 3],
  ['Gjilan', 'Kosovo', 'XK', 42.4637, 21.4694, 'Europe/Belgrade', 3],
  ['Peja', 'Kosovo', 'XK', 42.6591, 20.2883, 'Europe/Belgrade', 3],
  ['Tirana', 'Albania', 'AL', 41.3275, 19.8187, 'Europe/Tirane', 3],
  ['Shkoder', 'Albania', 'AL', 42.0683, 19.5126, 'Europe/Tirane', 3],
  ['Elbasan', 'Albania', 'AL', 41.1125, 20.0822, 'Europe/Tirane', 3],
  ['Istanbul', 'Turkey', 'TR', 41.0082, 28.9784, 'Europe/Istanbul', 13],
  ['Debar', 'North Macedonia', 'MK', 41.5250, 20.5270, 'Europe/Skopje', 3],
  ['Veles', 'North Macedonia', 'MK', 41.7156, 21.7756, 'Europe/Skopje', 3],
  ['Ferizaj', 'Kosovo', 'XK', 42.3702, 21.1553, 'Europe/Belgrade', 3],
  ['Gjakova', 'Kosovo', 'XK', 42.3803, 20.4308, 'Europe/Belgrade', 3],
  ['Mitrovica', 'Kosovo', 'XK', 42.8914, 20.8660, 'Europe/Belgrade', 3],
  ['Durres', 'Albania', 'AL', 41.3246, 19.4565, 'Europe/Tirane', 3],
  ['Sarajevo', 'Bosnia', 'BA', 43.8563, 18.4131, 'Europe/Sarajevo', 3],
  ['Tuzla', 'Bosnia', 'BA', 44.5384, 18.6671, 'Europe/Sarajevo', 3],
  ['Zenica', 'Bosnia', 'BA', 44.2034, 17.9077, 'Europe/Sarajevo', 3],
  ['Mostar', 'Bosnia', 'BA', 43.3438, 17.8078, 'Europe/Sarajevo', 3],
  ['Ankara', 'Turkey', 'TR', 39.9334, 32.8597, 'Europe/Istanbul', 13],
  ['Izmir', 'Turkey', 'TR', 38.4237, 27.1428, 'Europe/Istanbul', 13],
  ['Bursa', 'Turkey', 'TR', 40.1885, 29.0610, 'Europe/Istanbul', 13],
  ['Berlin', 'Germany', 'DE', 52.5200, 13.4050, 'Europe/Berlin', 3],
  ['Hamburg', 'Germany', 'DE', 53.5511, 9.9937, 'Europe/Berlin', 3],
  ['Munich', 'Germany', 'DE', 48.1351, 11.5820, 'Europe/Berlin', 3],
  ['Cologne', 'Germany', 'DE', 50.9375, 6.9603, 'Europe/Berlin', 3],
  ['Frankfurt', 'Germany', 'DE', 50.1109, 8.6821, 'Europe/Berlin', 3],
  ['Stuttgart', 'Germany', 'DE', 48.7758, 9.1829, 'Europe/Berlin', 3],
  ['Vienna', 'Austria', 'AT', 48.2082, 16.3738, 'Europe/Vienna', 3],
  ['Zurich', 'Switzerland', 'CH', 47.3769, 8.5417, 'Europe/Zurich', 3],
  ['Makkah', 'Saudi Arabia', 'SA', 21.4225, 39.8262, 'Asia/Riyadh', 4],
  ['Madinah', 'Saudi Arabia', 'SA', 24.4672, 39.6111, 'Asia/Riyadh', 4],
];
export const CITIES: UserLocation[] = CITY_ROWS.map(
  ([city, country, countryCode, latitude, longitude, timezone, calculationMethod]) => ({
    city, country, countryCode, latitude, longitude, timezone, calculationMethod,
  })
);

/** Every city under the name its readers know; where a language is missing, it writes the name as in English. */
const CITY_NAMES: Record<string, Partial<Record<SupportedLanguage, string>>> = {
  Skopje: { sq: 'Shkup', mk: 'Скопје', tr: 'Üsküp', bs: 'Skoplje' },
  Gostivar: { mk: 'Гостивар' },
  Tetovo: { sq: 'Tetovë', mk: 'Тетово', tr: 'Kalkandelen' },
  Kumanovo: { sq: 'Kumanovë', mk: 'Куманово' },
  Ohrid: { sq: 'Ohër', mk: 'Охрид', tr: 'Ohri' },
  Struga: { sq: 'Strugë', mk: 'Струга' },
  Bitola: { sq: 'Manastir', mk: 'Битола', tr: 'Manastır', bs: 'Bitolj' },
  Kicevo: { en: 'Kičevo', de: 'Kičevo', bs: 'Kičevo', sq: 'Kërçovë', mk: 'Кичево', tr: 'Kırçova' },
  Debar: { sq: 'Dibër', mk: 'Дебар', tr: 'Debre' },
  Veles: { mk: 'Велес', tr: 'Köprülü' },
  Pristina: { sq: 'Prishtinë', mk: 'Приштина', tr: 'Priştine', bs: 'Priština' },
  Prizren: { mk: 'Призрен' },
  Tirana: { sq: 'Tiranë', mk: 'Тирана', tr: 'Tiran' },
  Shkoder: { sq: 'Shkodër', mk: 'Скадар', tr: 'İşkodra', bs: 'Skadar' },
  Durres: { sq: 'Durrës', mk: 'Драч', tr: 'Draç', bs: 'Drač' },
  Istanbul: { sq: 'Stamboll', mk: 'Истанбул', tr: 'İstanbul' },
  Sarajevo: { sq: 'Sarajevë', mk: 'Сараево', tr: 'Saraybosna' },
  Gjilan: { mk: 'Гнилане', tr: 'Gilan', bs: 'Gnjilane' },
  Peja: { sq: 'Pejë', mk: 'Пеќ', tr: 'İpek', bs: 'Peć' },
  Ferizaj: { mk: 'Урошевац', tr: 'Ferizovik', bs: 'Uroševac' },
  Gjakova: { sq: 'Gjakovë', mk: 'Ѓаковица', tr: 'Yakova', bs: 'Đakovica' },
  Mitrovica: { sq: 'Mitrovicë', mk: 'Митровица', tr: 'Mitroviça' },
  Elbasan: { mk: 'Елбасан', tr: 'İlbasan' },
  Tuzla: { mk: 'Тузла' },
  Zenica: { mk: 'Зеница' },
  Mostar: { mk: 'Мостар' },
  Ankara: { mk: 'Анкара' },
  Izmir: { mk: 'Измир', tr: 'İzmir' },
  Bursa: { mk: 'Бурса' },
  Berlin: { mk: 'Берлин' },
  Hamburg: { mk: 'Хамбург' },
  Munich: { sq: 'Mynih', mk: 'Минхен', tr: 'Münih', de: 'München', bs: 'Minhen' },
  Cologne: { sq: 'Këln', mk: 'Келн', tr: 'Köln', de: 'Köln', bs: 'Keln' },
  Frankfurt: { mk: 'Франкфурт' },
  Stuttgart: { sq: 'Shtutgart', mk: 'Штутгарт', bs: 'Štutgart' },
  Vienna: { sq: 'Vjenë', mk: 'Виена', tr: 'Viyana', de: 'Wien', bs: 'Beč' },
  Zurich: { sq: 'Cyrih', mk: 'Цирих', tr: 'Zürih', de: 'Zürich', bs: 'Cirih' },
  Makkah: { sq: 'Mekë', mk: 'Мека', tr: 'Mekke', de: 'Mekka', bs: 'Mekka' },
  Madinah: { sq: 'Medinë', mk: 'Медина', tr: 'Medine', de: 'Medina', bs: 'Medina' },
};
export const cityName = (city: string, language: SupportedLanguage) => CITY_NAMES[city]?.[language] ?? city;

const fold = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const searchCities = (query: string, language: SupportedLanguage) => {
  const wanted = fold(query.trim());
  return CITIES.filter((city) => [city.city, cityName(city.city, language), city.country, countryName(city.country, language)].some((v) => fold(v).includes(wanted)));
};

export const distanceKm = (a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) => {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
export const nearestCity = (place: { latitude: number; longitude: number }) =>
  CITIES.map((city) => ({ city, km: distanceKm(place, city) })).reduce((best, item) => (item.km < best.km ? item : best));
