import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, addToRanges, completePrayerDays, completeReadingDays, pausedDays, prayerMoment, rangesCount,
  recordAyah, streakOf, togglePrayer, toMinutes, zonedInstant, zonedNow, PRAYER_KEYS,
  type PrayerLog, type Ranges, type ReadingLog,
} from '../src/lib/core';

const T = { fajr: '05:12', sunrise: '07:02', dhuhr: '11:36', asr: '13:53', maghrib: '16:10', isha: '17:54' };
const at = (dateKey: string, hhmm: string, seconds = 0) => ({ dateKey, minutes: toMinutes(hhmm)!, seconds });
const fullDay = () => Object.fromEntries(PRAYER_KEYS.map((k) => [k, 'prayed'])) as any;

test('a prayer cannot begin before its time', () => {
  assert.deepEqual(prayerMoment(at('2026-12-24', '13:52', 59), T).begun, ['fajr', 'dhuhr']);
  assert.deepEqual(prayerMoment(at('2026-12-24', '13:53'), T).begun, ['fajr', 'dhuhr', 'asr']);
});
test('after midnight and before Fajr, Isha still belongs to yesterday', () => {
  const m = prayerMoment(at('2026-12-25', '00:30'), T);
  assert.equal(m.prayerDay, '2026-12-24');
  assert.equal(m.next, 'fajr');
  assert.equal(m.secondsUntilNext, (4 * 60 + 42) * 60);
});
test('after Isha the countdown runs to tomorrow\'s Fajr', () => {
  const m = prayerMoment(at('2026-12-24', '23:00'), T, '05:13');
  assert.equal(m.prayerDay, '2026-12-24');
  assert.equal(m.secondsUntilNext, (60 + 5 * 60 + 13) * 60);
});
test('Isha after midnight in northern summers is not treated as begun in the morning', () => {
  const summer = { ...T, maghrib: '21:50', isha: '00:20' };
  const m = prayerMoment(at('2026-06-21', '12:00'), summer);
  assert.ok(!m.begun.includes('isha'));
  assert.equal(prayerMoment(at('2026-06-21', '23:00'), summer).next, 'isha');
});
test('unticking and re-ticking a prayer never changes the streak', () => {
  let log: PrayerLog = { '2026-12-22': fullDay(), '2026-12-23': fullDay(), '2026-12-24': fullDay() };
  const streak = () => streakOf(completePrayerDays(log), '2026-12-24').current;
  assert.equal(streak(), 3);
  log = togglePrayer(log, '2026-12-24', 'isha', '2026-12-24');
  assert.equal(streak(), 2);
  log = togglePrayer(log, '2026-12-24', 'isha', '2026-12-24');
  assert.equal(streak(), 3);
});
test('a streak ends after a missed day and is not shown stale', () => {
  assert.equal(streakOf(['2026-12-20', '2026-12-21'], '2026-12-24').current, 0);
  assert.equal(streakOf(['2026-12-20', '2026-12-21'], '2026-12-24').longest, 2);
});
test('making up a missed prayer later is logged as qada and future days are refused', () => {
  assert.equal(togglePrayer({}, '2026-12-23', 'fajr', '2026-12-24')['2026-12-23'].fajr, 'qada');
  const log = {};
  assert.equal(togglePrayer(log, '2026-12-25', 'fajr', '2026-12-24'), log);
});
test('paused days neither break nor add to a streak', () => {
  const pause = pausedDays([{ from: '2026-12-21', to: '2026-12-22' }], '2026-12-24');
  const result = streakOf(['2026-12-20', '2026-12-23'], '2026-12-24', pause);
  assert.deepEqual(result, { current: 2, longest: 2 });
});
test('days survive clock changes, leap days and new year', () => {
  assert.equal(addDays('2027-03-28', 1), '2027-03-29');
  assert.equal(addDays('2026-10-25', -1), '2026-10-24');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});
test('the city clock is used, not the phone clock', () => {
  assert.deepEqual(zonedNow(new Date('2026-12-24T23:30:00Z'), 'Europe/Skopje'), { dateKey: '2026-12-25', minutes: 30, seconds: 0 });
  assert.equal(zonedInstant('2026-12-24', toMinutes('17:54')!, 'Europe/Skopje').toISOString(), '2026-12-24T16:54:00.000Z');
  assert.equal(zonedInstant('2026-07-01', toMinutes('05:00')!, 'Europe/Skopje').toISOString(), '2026-07-01T03:00:00.000Z');
});
test('opening a late ayah does not count the ayahs before it', () => {
  let r: Ranges = addToRanges([], 200);
  assert.equal(rangesCount(r), 1);
  r = addToRanges(addToRanges(r, 202), 201);
  assert.deepEqual(r, [[200, 202]]);
  assert.equal(addToRanges(r, 201), r);
});
test('going back and forth does not fake the daily goal', () => {
  let log: ReadingLog = {};
  for (let i = 0; i < 5; i++) log = recordAyah(log, '2026-12-24', 1, 1, 3);
  assert.equal(log['2026-12-24'].count, 1);
  log = recordAyah(recordAyah(log, '2026-12-24', 1, 2, 3), '2026-12-24', 1, 3, 3);
  assert.deepEqual(completeReadingDays(log), ['2026-12-24']);
  log = recordAyah(log, '2026-12-24', 1, 4, 10);
  assert.deepEqual(completeReadingDays(log), ['2026-12-24']);
});
