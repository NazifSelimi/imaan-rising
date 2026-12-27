/** Surah names as each language writes them. English and German use the names in the Quran data. */
import type { SupportedLanguage } from '../types';

const BOSNIAN = `El-Fatiha,El-Bekare,Alu Imran,En-Nisa,El-Maide,El-En'am,El-E'araf,El-Enfal,Et-Tevbe,Junus,Hud,Jusuf,Er-Ra'd,Ibrahim,El-Hidžr,En-Nahl,El-Isra,El-Kehf,Merjem,Ta-Ha,El-Enbija,El-Hadždž,El-Mu'minun,En-Nur,El-Furkan,Eš-Šu'ara,En-Neml,El-Kasas,El-Ankebut,Er-Rum,Lukman,Es-Sedžda,El-Ahzab,Es-Sebe',Fatir,Ja-Sin,Es-Saffat,Sad,Ez-Zumer,Gafir,Fussilet,Eš-Šura,Ez-Zuhruf,Ed-Duhan,El-Džasija,El-Ahkaf,Muhammed,El-Feth,El-Hudžurat,Kaf,Ez-Zarijat,Et-Tur,En-Nedžm,El-Kamer,Er-Rahman,El-Vaki'a,El-Hadid,El-Mudžadela,El-Hašr,El-Mumtehina,Es-Saff,El-Džumu'a,El-Munafikun,Et-Tegabun,Et-Talak,Et-Tahrim,El-Mulk,El-Kalem,El-Hakka,El-Me'aridž,Nuh,El-Džinn,El-Muzzemmil,El-Muddessir,El-Kijama,El-Insan,El-Murselat,En-Nebe',En-Nazi'at,Abese,Et-Tekvir,El-Infitar,El-Mutaffifin,El-Inšikak,El-Burudž,Et-Tarik,El-E'ala,El-Gašija,El-Fedžr,El-Beled,Eš-Šems,El-Lejl,Ed-Duha,El-Inširah,Et-Tin,El-Alek,El-Kadr,El-Bejjina,Ez-Zilzal,El-Adijat,El-Kari'a,Et-Tekasur,El-Asr,El-Humeze,El-Fil,Kurejš,El-Ma'un,El-Kevser,El-Kafirun,En-Nasr,El-Mesed,El-Ihlas,El-Felek,En-Nas`.split(',');

const TURKISH = `Fâtiha,Bakara,Âl-i İmrân,Nisâ,Mâide,En'âm,A'râf,Enfâl,Tevbe,Yûnus,Hûd,Yûsuf,Ra'd,İbrâhîm,Hicr,Nahl,İsrâ,Kehf,Meryem,Tâhâ,Enbiyâ,Hac,Mü'minûn,Nûr,Furkân,Şuarâ,Neml,Kasas,Ankebût,Rûm,Lokmân,Secde,Ahzâb,Sebe',Fâtır,Yâsîn,Sâffât,Sâd,Zümer,Mü'min,Fussilet,Şûrâ,Zuhruf,Duhân,Câsiye,Ahkâf,Muhammed,Fetih,Hucurât,Kâf,Zâriyât,Tûr,Necm,Kamer,Rahmân,Vâkıa,Hadîd,Mücâdele,Haşr,Mümtehine,Saff,Cum'a,Münâfikûn,Tegâbün,Talâk,Tahrîm,Mülk,Kalem,Hâkka,Meâric,Nûh,Cin,Müzzemmil,Müddessir,Kıyâme,İnsân,Mürselât,Nebe',Nâziât,Abese,Tekvîr,İnfitâr,Mutaffifîn,İnşikâk,Burûc,Târık,A'lâ,Gâşiye,Fecr,Beled,Şems,Leyl,Duhâ,İnşirâh,Tîn,Alak,Kadir,Beyyine,Zilzâl,Âdiyât,Kâria,Tekâsür,Asr,Hümeze,Fîl,Kureyş,Mâûn,Kevser,Kâfirûn,Nasr,Tebbet,İhlâs,Felak,Nâs`.split(',');

// Albanian and Macedonian share the Bosnian forms and write them with their own letters.
const ALBANIAN_OWN: Record<number, string> = { 3: 'Ali Imran', 7: "El-A'raf", 9: 'Et-Teube', 87: "El-A'la" };
const albanian = (name: string) => {
  const letters: Record<string, string> = { š: 'sh', Š: 'Sh', dž: 'xh', Dž: 'Xh', ž: 'zh', Ž: 'Zh' };
  return name.replace(/[Dd]ž|[šŠžŽ]/g, (letter) => letters[letter]);
};
const CYRILLIC: Record<string, string> = {
  dž: 'џ', a: 'а', b: 'б', c: 'ц', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ј', k: 'к', l: 'л', m: 'м', n: 'н',
  o: 'о', p: 'п', r: 'р', s: 'с', š: 'ш', t: 'т', u: 'у', v: 'в', z: 'з', ž: 'ж',
};
const macedonian = (name: string) =>
  name.replace(/dž|[a-zšž]/gi, (letter) => {
    const own = CYRILLIC[letter.toLowerCase()];
    return letter[0] === letter[0].toLowerCase() ? own : own.toUpperCase();
  });

const NAMES: Partial<Record<SupportedLanguage, string[]>> = {
  bs: BOSNIAN,
  tr: TURKISH,
  sq: BOSNIAN.map((name, index) => ALBANIAN_OWN[index + 1] ?? albanian(name)),
  mk: BOSNIAN.map(macedonian),
};

export const surahName = (surah: { number: number; name: string }, language: SupportedLanguage) =>
  NAMES[language]?.[surah.number - 1] ?? surah.name;
