import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apart, logo } from '../src/scripts/seen.js';
const data = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const good = (bg, ink) => { for (const page of ['#f1f1ed', '#171816']) { const [body, cut] = logo(bg, ink, page), say = `${bg} ${ink} on ${page}: ${body} ${cut}`; assert.ok(apart(cut, body) >= 4, say); assert.ok(apart(body, page) >= 1.2, say); } };
test('the logo is seen in the colours of every station', () => {
  // world stations borrow these pairs, see paints in world.js; Falling asleep has a pair of its own in app.js
  for (const s of JSON.parse(data('data/stations.json'))) good(s.bg, s.ink);
  const own = [...data('scripts/app.js').matchAll(/bg: '(#\w{6})', ink: '(#\w{6})'/g)]; assert.ok(own.length);
  for (const [, bg, ink] of own) good(bg, ink);
});
test('and in any colours at all, even both the same as the page', () => {
  const all = []; for (const r of ['00', '40', '80', 'c0', 'ff']) for (const g of ['00', '40', '80', 'c0', 'ff']) for (const b of ['00', '40', '80', 'c0', 'ff']) all.push(`#${r}${g}${b}`);
  all.push('#f1f1ed', '#171816');
  for (const bg of all) for (const ink of all) good(bg, ink);
});
