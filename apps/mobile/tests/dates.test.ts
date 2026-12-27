import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateText } from '../src/lib/dates';

test('dates are written in all six languages, whatever the device knows', () => {
  const full = (language: string) => dateText('2026-12-24', language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  assert.equal(full('en'), 'Thursday, 24 December 2026');
  assert.equal(full('sq'), 'E enjte, 24 dhjetor 2026');
  assert.equal(full('mk'), 'Четврток, 24 декември 2026');
  assert.equal(full('tr'), '24 Aralık 2026 Perşembe');
  assert.equal(full('de'), 'Donnerstag, 24. Dezember 2026');
  assert.equal(full('bs'), 'Četvrtak, 24. decembar 2026');
});

test('every month and weekday has a name', () => {
  for (const language of ['en', 'sq', 'mk', 'tr', 'de', 'bs'])
    for (const style of ['long', 'short'] as const) {
      const months = Array.from({ length: 12 }, (_, i) => dateText(`2026-${String(i + 1).padStart(2, '0')}-05`, language, { month: style }));
      const days = Array.from({ length: 7 }, (_, i) => dateText(`2026-02-0${i + 1}`, language, { weekday: style }));
      assert.equal(new Set(months).size, 12, `${language} ${style} ${months}`);
      assert.equal(new Set(days).size, 7, `${language} ${style} ${days}`);
    }
});
