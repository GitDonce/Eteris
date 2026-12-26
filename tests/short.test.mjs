import { test } from 'node:test';
import assert from 'node:assert/strict';
import { short } from '../src/data/short.js';
test('short country names are real countries, and shorter than the full name', () => {
  for (const [lang, names] of Object.entries(short)) { const full = new Intl.DisplayNames(lang, { type: 'region' }); for (const [c, n] of Object.entries(names)) { assert.notEqual(full.of(c), c); assert.ok(n.length < full.of(c).length && n.length <= 16, `${lang} ${c} ${n}`); } }
});
