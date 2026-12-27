import type { AyahRef } from './lib/quran';
import type { Hadith, HadithCollection } from './types';

/** Every screen and what it needs to open. */
export interface Routes {
  Home: undefined;
  Prayer: undefined;
  Quran: undefined;
  Hadith: undefined;
  Qibla: undefined;
  PrayerCalendar: undefined;
  QuranReader: AyahRef;
  QuranSettings: undefined;
  HadithBooks: { collection: HadithCollection };
  HadithList: { collection: HadithCollection; book: number; count: number };
  HadithDetail: { hadith: Hadith };
  HadithFavorites: undefined;
  HadithHistory: undefined;
  HadithRandom: undefined;
  HadithSearch: undefined;
  Tasbeeh: undefined;
  TasbeehHistory: undefined;
  Duas: undefined;
  IslamicCalendar: undefined;
  AsmaUlHusna: undefined;
  Settings: undefined;
}
export type RouteName = keyof Routes;
export interface Navigation {
  navigate: <Name extends RouteName>(...args: Routes[Name] extends undefined ? [name: Name] : [name: Name, params: Routes[Name]]) => void;
  goBack: () => void;
}
export interface ScreenProps<Name extends RouteName = RouteName> {
  navigation: Navigation;
  params: Routes[Name];
}
