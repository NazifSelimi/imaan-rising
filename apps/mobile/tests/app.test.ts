import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gregorianOf, hijriOf } from '../src/lib/hijri';
import { timesFor } from '../src/lib/prayer-times';
import { hasBegun, planReminders } from '../src/lib/reminders';
import * as Q from '../src/lib/quran';
import { addDays, PRAYER_KEYS, toMinutes, TIME_KEYS } from '../src/lib/core';
import { prayerStreak, usePrayerStore } from '../src/stores/prayer.store';
import { quranStreak, todayReading, useQuranStore } from '../src/stores/quran.store';

const GOSTIVAR = { latitude: 41.7968, longitude: 20.9082, timezone: 'Europe/Skopje' };
const BERLIN = { latitude: 52.52, longitude: 13.405, timezone: 'Europe/Berlin' };
const base = {
  now: new Date('2026-12-24T11:00:00Z'), place: GOSTIVAR, method: 3, prayersEnabled: true, minutesBefore: 0, log: {},
  prayerPaused: false, quranAfter: null, quranDoneToday: false, quranPaused: false,
};

test('times are in order on every day of two years, in the Balkans and in Berlin', () => {
  for (const place of [GOSTIVAR, BERLIN]) for (const method of [1, 2, 3, 4, 5, 13]) {
    for (let day = '2026-01-01'; day < '2028-01-01'; day = addDays(day, 3)) {
      const times = timesFor(place, method, day);
      let last = -1;
      for (const key of TIME_KEYS) {
        assert.match(times[key], /^\d\d:\d\d$/);
        let minutes = toMinutes(times[key])!;
        if (key === 'isha' && minutes < last) minutes += 1440;
        assert.ok(minutes > last, `${day} method ${method} ${JSON.stringify(times)}`);
        last = minutes;
      }
    }
  }
});
test('Gostivar times match Aladhan to within three minutes', () => {
  const times = timesFor(GOSTIVAR, 3, '2027-01-15');
  const published = { fajr: '05:23', sunrise: '07:02', dhuhr: '11:46', asr: '14:10', maghrib: '16:30', isha: '18:03' } as const;
  for (const key of TIME_KEYS) assert.ok(Math.abs(toMinutes(times[key])! - toMinutes(published[key])!) <= 3, `${key} ${times[key]}`);
});
test('a mosque adjustment moves only its own prayer', () => {
  const plain = timesFor(GOSTIVAR, 3, '2026-12-24');
  const moved = timesFor(GOSTIVAR, 3, '2026-12-24', { isha: 5 });
  assert.equal(toMinutes(moved.isha)! - toMinutes(plain.isha)!, 5);
  assert.equal(moved.fajr, plain.fajr);
});
test('Hijri dates convert both ways', () => {
  assert.deepEqual(hijriOf('2024-07-07'), { year: 1446, month: 1, day: 1 });
  for (let day = '2025-01-01'; day < '2030-01-01'; day = addDays(day, 11)) assert.equal(gregorianOf(hijriOf(day)!), day);
  assert.equal(gregorianOf(hijriOf('2026-12-24', 1)!, 1), '2026-12-24');
});
test('the Quran index is complete and next/previous walk through every ayah', () => {
  assert.equal(Q.SURAHS.reduce((sum, s) => sum + s.ayahs, 0), 6236);
  let ref: Q.AyahRef | null = { surah: 1, ayah: 1 }, count = 0;
  while (ref) {
    count++;
    assert.equal(Q.numberInQuran(ref), count);
    const next: Q.AyahRef | null = Q.nextRef(ref);
    if (next) assert.deepEqual(Q.previousRef(next), ref);
    ref = next;
  }
  assert.equal(count, 6236);
  assert.deepEqual(Q.previousRef({ surah: 3, ayah: 1 }), { surah: 2, ayah: 286 });
  assert.equal(Q.juzOf({ surah: 2, ayah: 141 }), 1);
  assert.equal(Q.juzOf({ surah: 2, ayah: 142 }), 2);
  assert.equal(Q.pageOf({ surah: 114, ayah: 6 }), 604);
  assert.deepEqual(Q.validRef(999, -4), { surah: 114, ayah: 1 });
});
test('surah search is forgiving', () => {
  const find = (q: string) => Q.searchSurahs(q).map((s) => s.number);
  assert.ok(find('baqara').includes(2));
  assert.ok(find('kahf').includes(18));
  assert.ok(find('yasin').includes(36));
  assert.deepEqual(find('114'), [114]);
  assert.equal(Q.searchSurahs('cow', 'sq').length, 0);
});
test('juz progress and unknown reciters', () => {
  assert.equal(Q.juzProgress({ 1: [[1, 7]], 2: [[1, 141]] }, 1), 1);
  assert.equal(Q.juzProgress({ 2: [[142, 142]] }, 1), 0);
  assert.match(Q.audioUrl({ surah: 2, ayah: 1 }, 'ar.sudais'), /192\/ar\.abdurrahmaansudais\/8\.mp3$/);
});
test('reminders: ten days ahead, in the future, under the iOS limit, unique', () => {
  const plan = planReminders({ ...base, quranAfter: 'maghrib' });
  assert.ok(plan.length <= 60 && plan.length >= 50);
  assert.ok(plan.every((r) => r.at > base.now));
  assert.equal(new Set(plan.map((r) => r.id)).size, plan.length);
  assert.equal(plan[0].prayer, 'asr');
});
test('reminders stay silent once done, when paused, or without a city', () => {
  const done = planReminders({ ...base, log: { '2026-12-24': { asr: 'prayed' } }, quranAfter: 'isha', quranDoneToday: true });
  assert.equal(done[0].prayer, 'maghrib');
  assert.ok(!done.some((r) => r.id === 'quran-2026-12-24'));
  assert.equal(planReminders({ ...base, prayerPaused: true }).length, 0);
  assert.equal(planReminders({ ...base, place: null }).length, 0);
});
test('"Prayed" on a notification is refused before the prayer begins', () => {
  assert.equal(hasBegun(base.now, GOSTIVAR, 3, '2026-12-24', 'dhuhr'), true);
  assert.equal(hasBegun(base.now, GOSTIVAR, 3, '2026-12-24', 'asr'), false);
  assert.equal(hasBegun(new Date('2026-12-24T23:30:00Z'), GOSTIVAR, 3, '2026-12-24', 'isha'), true);
});
test('store: starting with one prayer, then all five, keeps the earlier streak', () => {
  const s = () => usePrayerStore.getState();
  s().reset();
  s().setFocus(['fajr'], '2026-12-22');
  s().toggle('2026-12-22', 'fajr', '2026-12-22');
  s().toggle('2026-12-23', 'fajr', '2026-12-23');
  assert.equal(prayerStreak(s(), '2026-12-23').current, 2);
  s().setFocus([...PRAYER_KEYS], '2026-12-24');
  s().toggle('2026-12-24', 'fajr', '2026-12-24');
  assert.equal(prayerStreak(s(), '2026-12-24').current, 2);
  s().markPrayed('2026-12-24', 'fajr', '2026-12-24');
  assert.equal(s().log['2026-12-24'].fajr, 'prayed');
  s().setFocus([], '2026-12-24');
  assert.equal(s().focus.length, 5);
});
test('store: old saved data is carried over', async () => {
  const storage = (globalThis as any).__storage as Map<string, string>;
  storage.set('@imaanrising/prayer_tracker', JSON.stringify({ version: 0, state: { prayerHistory: { '2026-03-01': { fajr: true, dhuhr: false } }, streak: 9 } }));
  storage.set('@imaanrising/quran_progress', JSON.stringify({ version: 0, state: { readingProgress: { 1: 7, 2: 999 }, lastReadPosition: { surahNumber: 2, ayahNumber: 5 }, bookmarks: [], settings: { arabicFontSize: 34, selectedReciter: 'ar.sudais' } } }));
  await usePrayerStore.persist.rehydrate();
  await useQuranStore.persist.rehydrate();
  assert.deepEqual(usePrayerStore.getState().log, { '2026-03-01': { fajr: 'prayed' } });
  assert.deepEqual(useQuranStore.getState().read, { 1: [[1, 7]], 2: [[1, 286]] });
  assert.equal(useQuranStore.getState().settings.selectedReciter, 'ar.abdurrahmaansudais');
  assert.equal(useQuranStore.getState().settings.showTranslation, true);
});
test('store: daily reading, streak and pause', () => {
  const s = () => useQuranStore.getState();
  s().reset();
  s().setDailyGoal(1);
  s().markRead({ surah: 1, ayah: 1 }, '2026-12-20');
  s().startPause('2026-12-21');
  s().endPause('2026-12-23');
  s().markRead({ surah: 1, ayah: 2 }, '2026-12-24');
  assert.equal(quranStreak(s(), '2026-12-24').current, 2);
  assert.deepEqual(todayReading(s(), '2026-12-24'), { count: 1, goal: 1, done: true });
});
