import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const LANGUAGES = ['en', 'sq', 'mk', 'tr', 'de', 'bs'];
const flatten = (tree: any, prefix = ''): Record<string, string> =>
  Object.entries(tree).reduce((all, [key, value]) => ({
    ...all, ...(typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : { [prefix + key]: value }),
  }), {});
const texts = Object.fromEntries(LANGUAGES.map((l) =>
  [l, flatten(JSON.parse(fs.readFileSync(`${root}/src/i18n/locales/${l}.json`, 'utf8')))]));
const sources = (fs.readdirSync(`${root}/src`, { recursive: true }) as string[])
  .filter((file) => /\.tsx?$/.test(file)).map((file) => `src/${file}`).concat('App.tsx');

test('every text used by the app exists in all six languages', () => {
  const missing = new Set<string>();
  const areas = Object.keys(JSON.parse(fs.readFileSync(`${root}/src/i18n/locales/en.json`, 'utf8'))).join('|');
  const looksLikeKey = new RegExp(`['"]((?:${areas})(?:\\.\\w+)+)['"]`, 'g');
  for (const file of sources)
    for (const [, key] of fs.readFileSync(`${root}/${file}`, 'utf8').matchAll(looksLikeKey))
      for (const language of LANGUAGES) if (typeof texts[language][key] !== 'string') missing.add(`${language} ${key} (${file})`);
  assert.deepEqual([...missing], []);
});
test('all languages have the same keys and placeholders, and nothing is empty', () => {
  const names = (value: string) => [...value.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort().join();
  for (const language of LANGUAGES) {
    assert.deepEqual(Object.keys(texts[language]).sort(), Object.keys(texts.en).sort());
    for (const [key, value] of Object.entries(texts[language])) {
      assert.ok(value.trim(), `${language} ${key}`);
      assert.equal(names(value), names(texts.en[key]), `${language} ${key}`);
    }
  }
});
test('no English sentence is left in another language', () => {
  const left: string[] = [];
  for (const language of LANGUAGES.slice(1))
    for (const [key, value] of Object.entries(texts[language]))
      if (value === texts.en[key] && value.split(' ').length > 2 && /[a-z]/i.test(value) && !/{{/.test(value)) left.push(`${language} ${key}`);
  assert.deepEqual(left, []);
});
test('Macedonian does not mix Latin letters into Cyrillic words', () => {
  const mixed = Object.entries(texts.mk).filter(([, v]) => /[a-z][а-шѓѕјљњќџ]|[а-шѓѕјљњќџ][a-z]/i.test(v.replace(/{{\w+}}/g, ' '))).map(([k]) => k);
  assert.deepEqual(mixed, []);
});

test('every dua has its text, occasion and source in every language', async () => {
  const { getLocalizedDuas } = await import('../src/data/duas');
  for (const language of ['en', 'sq', 'mk', 'tr', 'de', 'bs'] as const)
    for (const dua of getLocalizedDuas(language))
      assert.ok(dua.translation && dua.occasion && dua.source && !dua.source.includes('undefined'), `${language} ${dua.id}`);
});

test('all 114 surahs have a name of their own in every language', async () => {
  const [{ SURAHS }, { surahName }] = await Promise.all([import('../src/lib/quran'), import('../src/data/surah-names')]);
  for (const language of ['en', 'sq', 'mk', 'tr', 'de', 'bs'] as const) {
    const names = SURAHS.map((surah) => surahName(surah, language));
    assert.equal(new Set(names).size, 114, language);
    if (language === 'mk') assert.ok(names.every((name) => !/[a-z]/i.test(name)), 'Cyrillic only');
  }
});
