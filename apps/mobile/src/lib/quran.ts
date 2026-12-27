/** The Quran as shipped inside the app: positions, names and progress. Texts load on demand. */
import index from '../data/quran/index.json';
import { surahName } from '../data/surah-names';
import type { SupportedLanguage } from '../types';
import { rangesCount, type Ranges } from './core';

export interface SurahInfo {
  number: number;
  arabicName: string;
  name: string;
  meaning: string;
  revelationType: 'Meccan' | 'Medinan';
  ayahs: number;
  /** Ayahs of the Quran before this surah. */
  offset: number;
}

export interface AyahRef {
  surah: number;
  ayah: number;
}

export const TOTAL_AYAHS = 6236;

let running = 0;
export const SURAHS: SurahInfo[] = (index.surahs as [string, string, string, string, number][]).map(
  ([arabicName, name, meaning, type, ayahs], i) => {
    const surah = { number: i + 1, arabicName, name, meaning, revelationType: type as 'Meccan' | 'Medinan', ayahs, offset: running };
    running += ayahs;
    return surah;
  }
);
export const JUZ_STARTS: AyahRef[] = (index.juz as [number, number][]).map(([surah, ayah]) => ({ surah, ayah }));
const PAGE_STARTS = index.pages as number[];

export const surahInfo = (number: number): SurahInfo => SURAHS[Math.min(114, Math.max(1, Math.trunc(number) || 1)) - 1];

/** Any input becomes an ayah that exists. */
export const validRef = (surah?: number, ayah?: number): AyahRef => {
  const info = surahInfo(surah ?? 1);
  return { surah: info.number, ayah: Math.min(info.ayahs, Math.max(1, Math.trunc(ayah ?? 1) || 1)) };
};

/** 1–6236 */
export const numberInQuran = ({ surah, ayah }: AyahRef) => surahInfo(surah).offset + ayah;

export const nextRef = ({ surah, ayah }: AyahRef): AyahRef | null =>
  ayah < surahInfo(surah).ayahs ? { surah, ayah: ayah + 1 } : surah < 114 ? { surah: surah + 1, ayah: 1 } : null;

export const previousRef = ({ surah, ayah }: AyahRef): AyahRef | null =>
  ayah > 1 ? { surah, ayah: ayah - 1 } : surah > 1 ? { surah: surah - 1, ayah: surahInfo(surah - 1).ayahs } : null;

const lastIndexAtOrBefore = (starts: number[], value: number) => {
  let found = 0;
  for (let i = 0; i < starts.length && starts[i] <= value; i++) found = i;
  return found;
};
const JUZ_NUMBERS = JUZ_STARTS.map(numberInQuran);
export const juzOf = (ref: AyahRef) => lastIndexAtOrBefore(JUZ_NUMBERS, numberInQuran(ref)) + 1;
export const pageOf = (ref: AyahRef) => lastIndexAtOrBefore(PAGE_STARTS, numberInQuran(ref)) + 1;

export type ReadMap = Record<number, Ranges>;
export const readInSurah = (read: ReadMap, surah: number) => rangesCount(read[surah]);
export const totalRead = (read: ReadMap) => Object.values(read).reduce((sum, ranges) => sum + rangesCount(ranges), 0);

/** Share of a juz that has been read, 0–1. */
export const juzProgress = (read: ReadMap, juz: number): number => {
  const from = JUZ_NUMBERS[juz - 1];
  const to = (JUZ_NUMBERS[juz] ?? TOTAL_AYAHS + 1) - 1;
  let count = 0;
  for (const surah of SURAHS) {
    for (const [first, last] of read[surah.number] ?? []) {
      count += Math.max(0, Math.min(to, surah.offset + last) - Math.max(from, surah.offset + first) + 1);
    }
  }
  return count / (to - from + 1);
};

const plain = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** "yasin", "Ya-Seen", "36" and "البقرة" all find their surah. */
export const searchSurahs = (query: string, language: SupportedLanguage = 'en'): SurahInfo[] => {
  const wanted = plain(query);
  if (!wanted) return SURAHS;
  if (/^\d+$/.test(wanted)) return SURAHS.filter((surah) => `${surah.number}`.startsWith(wanted));
  const loose = (value: string) => plain(value).replace(/(.)\1+/g, '$1').replace(/ee|i/g, 'i').replace(/e(?=n)/g, 'i').replace(/ou|oo/g, 'u');
  return SURAHS.filter((surah) =>
    [surah.name, surahName(surah, language), surah.arabicName.replace(/ٱ/g, 'ا'), language === 'en' ? surah.meaning : ''].some(
      (value) => value && (plain(value).includes(wanted) || loose(value).includes(loose(query)))
    )
  );
};

export interface Reciter {
  id: string;
  name: string;
  bitrate: number;
}
/** Every address was checked. A reciter is never silently swapped for another. */
export const RECITERS: Reciter[] = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy', bitrate: 128 },
  { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit Abdul Samad', bitrate: 192 },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary', bitrate: 128 },
  { id: 'ar.minshawi', name: 'Mohamed Siddiq Al-Minshawi', bitrate: 128 },
  { id: 'ar.abdurrahmaansudais', name: 'Abdul Rahman Al-Sudais', bitrate: 192 },
  { id: 'ar.mahermuaiqly', name: 'Maher Al-Muaiqly', bitrate: 128 },
];
const RENAMED: Record<string, string> = {
  'ar.abdulbasit': 'ar.abdulbasitmurattal',
  'ar.sudais': 'ar.abdurrahmaansudais',
};
export const reciterFor = (id: string): Reciter =>
  RECITERS.find((reciter) => reciter.id === (RENAMED[id] ?? id)) ?? RECITERS[0];
export const audioUrl = (ref: AyahRef, reciterId: string) => {
  const reciter = reciterFor(reciterId);
  return `https://cdn.islamic.network/quran/audio/${reciter.bitrate}/${reciter.id}/${numberInQuran(ref)}.mp3`;
};
