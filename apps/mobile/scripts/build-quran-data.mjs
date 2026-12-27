/**
 * Rebuilds src/data/quran from the original publishers and refuses to write anything
 * that is incomplete or looks misaligned. Run: node scripts/build-quran-data.mjs
 *
 * Arabic: Tanzil Uthmani text (tanzil.net, CC BY 3.0, verbatim), via alquran.cloud
 * en Saheeh International, de Bubenheim & Elyas, bs Korkut, transliteration: alquran.cloud
 * tr Rowwad Translation Center, sq Hasan Nahi, mk: quranenc.com, with their footnotes
 */
import fs from 'node:fs';
import path from 'node:path';

const out = path.join(import.meta.dirname, '../src/data/quran');
const index = JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8'));
const refs = index.surahs.flatMap((surah, s) => Array.from({ length: surah[4] }, (_, a) => [s + 1, a + 1]));
const clean = (text) => text.replace(/\ufeff/g, '').trim();
const json = async (url) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(40000) });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return await response.json();
    } catch (error) {
      if (attempt === 4) throw error;
    }
  }
};

const cloud = async (edition) =>
  (await json(`https://api.alquran.cloud/v1/quran/${edition}`)).data.surahs.flatMap((surah) =>
    surah.ayahs.map((ayah) => ({ ref: `${surah.number}:${ayah.numberInSurah}`, text: clean(ayah.text) })));

const quranEnc = async (key) => {
  const surahs = [];
  for (let start = 1; start <= 114; start += 38) {
    surahs.push(...await Promise.all(Array.from({ length: 38 }, (_, i) =>
      json(`https://quranenc.com/api/v1/translation/sura/${key}/${start + i}`))));
  }
  return surahs.flatMap((surah) => surah.result.map((ayah) => ({
    ref: `${ayah.sura}:${ayah.aya}`,
    // The number in front is the ayah number, which the reader already shows.
    text: clean(ayah.translation).replace(/^\d+\s*[.)\-]\s*/, ''),
    note: ayah.footnotes ? clean(ayah.footnotes) : '',
  })));
};

const [ar, translit, en, de, bs, tr, sq, mk] = await Promise.all([
  cloud('quran-uthmani'), cloud('en.transliteration'), cloud('en.sahih'), cloud('de.bubenheim'), cloud('bs.korkut'),
  quranEnc('turkish_rwwad'), quranEnc('albanian_nahi'), quranEnc('macedonian_group'),
]);
const all = { ar, translit, en, de, bs, tr, sq, mk };

// The API puts the Basmalah in front of each first ayah. It is part of the ayah only in Al-Fatiha.
const basmalahWords = ar[0].text.split(/\s+/).length;
refs.forEach(([surah, ayah], i) => {
  if (ayah === 1 && surah !== 1 && surah !== 9) {
    const words = ar[i].text.split(/\s+/);
    const letters = (value) => value.normalize('NFD').replace(/[^\u0621-\u064a\u0671]/g, '');
    if (letters(words.slice(0, basmalahWords).join('')) !== letters(ar[0].text)) throw new Error(`No Basmalah before ${surah}:1`);
    ar[i].text = words.slice(basmalahWords).join(' ');
  }
});

// Runs of very short ayahs that the length check cannot judge; read side by side on 24 Dec 2026, all aligned.
const reviewed = { de: ['74:1'], bs: ['53:5', '76:3'], tr: ['78:6', '78:13'], sq: ['76:3', '92:5'], mk: ['74:1', '76:3'] };

const problems = [];
const lengthsEn = en.map((ayah) => Math.log(ayah.text.length));
for (const [name, ayahs] of Object.entries(all)) {
  if (ayahs.length !== 6236) problems.push(`${name}: ${ayahs.length} ayahs`);
  ayahs.forEach((ayah, i) => {
    if (ayah.ref !== refs[i].join(':')) problems.push(`${name}: expected ${refs[i].join(':')}, got ${ayah.ref}`);
    if (!ayah.text) problems.push(`${name}: ${ayah.ref} is empty`);
  });
  const repeats = ayahs.filter((ayah, i) => i && ayah.text.length > 25 && ayah.text === ayahs[i - 1].text).map((a) => a.ref);
  if (repeats.some((ref) => ref !== '94:6')) problems.push(`${name}: repeats its neighbour at ${repeats}`);

  // If the text of some ayahs had slipped by one, their lengths would follow the neighbouring ayahs instead.
  const lengths = ayahs.map((ayah) => Math.log(ayah.text.length || 1));
  const fit = (from, to, shift) => {
    const pairs = [];
    for (let i = from; i < to; i++) if (refs[i + shift]?.[0] === refs[i][0]) pairs.push([lengths[i + shift], lengthsEn[i]]);
    const mean = (k) => pairs.reduce((sum, p) => sum + p[k], 0) / pairs.length;
    const [mx, my] = [mean(0), mean(1)];
    let xy = 0, xx = 0, yy = 0;
    for (const [x, y] of pairs) { xy += (x - mx) * (y - my); xx += (x - mx) ** 2; yy += (y - my) ** 2; }
    return xy / Math.sqrt(xx * yy || 1);
  };
  const slipped = [];
  for (let i = 0; i + 14 <= 6236; i += 7) {
    if (refs[i][0] !== refs[i + 13][0]) continue;
    const here = fit(i, i + 14, 0);
    if (Math.max(fit(i, i + 14, 1), fit(i, i + 14, -1)) > here + 0.25 && here < 0.5) slipped.push(refs[i].join(':'));
  }
  const unknown = slipped.filter((ref) => !reviewed[name]?.includes(ref));
  if (unknown.length) problems.push(`${name}: possible shift near ${unknown}`);
}

console.log(problems.length ? problems.slice(0, 40).join('\n') : 'All 8 texts: 6236 ayahs, in order, none empty, repeated or shifted.');
if (problems.length && !process.argv.includes('--force')) process.exit(1);
for (const [name, ayahs] of Object.entries(all)) fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(ayahs.map((a) => a.text)));
const notes = {};
for (const [name, ayahs] of Object.entries({ tr, sq, mk })) {
  notes[name] = Object.fromEntries(ayahs.flatMap((ayah, i) => (ayah.note ? [[i + 1, ayah.note]] : [])));
  console.log(name, 'footnotes', Object.keys(notes[name]).length);
}
fs.writeFileSync(path.join(out, 'notes.json'), JSON.stringify(notes));
