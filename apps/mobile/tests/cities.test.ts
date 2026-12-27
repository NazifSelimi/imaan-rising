import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITIES, cityName, countryName } from '../src/data/cities';

test('every city and country is written in Cyrillic for Macedonian readers', () => {
  for (const { city, country } of CITIES) {
    assert.match(cityName(city, 'mk'), /^[\u0400-\u04FF ]+$/, city);
    assert.match(countryName(country, 'mk'), /^[\u0400-\u04FF ]+$/, country);
  }
  assert.equal(cityName('Munich', 'de'), 'München');
});
