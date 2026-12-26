import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apart, seen } from '../src/scripts/seen.js';
const stations = JSON.parse(readFileSync(new URL('../src/data/stations.json', import.meta.url), 'utf8'));
test('the colour of every station is seen on the black and on the white logo', () => {
  for (const s of stations) for (const page of ['#f1f1ed', '#171816']) assert.ok(apart(seen(s.bg, s.ink, page), page) >= 4.5, `${s.id} ${page}`);
  assert.equal(seen('#0f6b57', '#f4ecc6', '#f1f1ed'), '#0f6b57'); // already clear, left alone
});
