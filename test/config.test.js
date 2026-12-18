import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, parseStationIds } from '../src/config.js';

test('normalizeConfig returns no station by default', () => {
  const config = normalizeConfig();
  assert.deepEqual(config.stations, []);
  assert.equal(config.poll_frequency, 3600);
});

test('parseStationIds keeps unique numeric ids, whatever the separator', () => {
  assert.deepEqual(parseStationIds('123, 456;789 123 abc'), ['123', '456', '789']);
  assert.deepEqual(parseStationIds(undefined), []);
});

test('parseStationIds caps the list at 10 stations', () => {
  const ids = Array.from({ length: 15 }, (_, i) => String(i + 1)).join(',');
  assert.equal(parseStationIds(ids).length, 10);
});

test('normalizeConfig coerces the interval and never goes below 15 minutes', () => {
  assert.equal(normalizeConfig({ poll_frequency: '7200' }).poll_frequency, 7200);
  assert.equal(normalizeConfig({ poll_frequency: 60 }).poll_frequency, 900);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 3600);
});
