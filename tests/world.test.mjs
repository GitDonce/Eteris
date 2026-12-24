import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// world.js is written for the bundler; give it plain Node's import and env.
const data = new URL('../src/data/stations.json', import.meta.url);
const code = readFileSync(new URL('../src/scripts/world.js', import.meta.url), 'utf8')
  .replace("'../data/stations.json'", `'${data}' with { type: 'json' }`)
  .replace(/import \{ lang, t \}.*/, "const lang = 'lt', t = { radio: 'Radijas' };").replaceAll('import.meta.env.PUBLIC_PREVIEW', 'undefined');
const { landOf, tidy } = await import('data:text/javascript,' + encodeURIComponent(code));
const raw = (o) => ({ stationuuid: 'abc', name: 'X', countrycode: 'FR', url_resolved: 'https://a/b', tags: '', ...o });

test('countries are understood with and without Lithuanian endings', () => {
  for (const [q, c] of [['Prancūzija', 'FR'], ['prancuzijos', 'FR'], ['latvija', 'LV'], ['lenkij', 'PL'], ['Vokietija', 'DE'], ['Japan', 'JP'], ['japonija', 'JP'], ['usa', 'US'], ['germany', 'DE']]) assert.equal(landOf(q), c, q);
  for (const q of ['nova', 'fip', 'indie', 'folk', 'dance', 'rock', 'chill', 'soul', 'latin']) assert.equal(landOf(q), null, q);
  for (const [q, c] of [['anglija', 'GB'], ['olandijos', 'NL'], ['korėja', 'KR'], ['JAV', 'US'], ['indija', 'IN'], ['kinija', 'CN'], ['graikija', 'GR'], ['maltos', 'MT']]) assert.equal(landOf(q), c, q);
});
test('foreign station names are cleaned', () => {
  assert.equal(tidy(raw({ name: 'Deutschlandfunk Nova | DLF | AAC 192k' })).name, 'Deutschlandfunk Nova');
  assert.equal(tidy(raw({ name: '\t -=Hot FM=- ' })).name, 'Hot FM');
  assert.equal(tidy(raw({ url_resolved: 'http://a/b' })), null);
  assert.equal(tidy(raw({ name: ' ' })), null);
  assert.equal(tidy(raw({ name: 'Radio ZET 107.5 FM' })).mhz, 107.5);
  assert.equal(tidy(raw({ name: 'Radio 128' })).mhz, 0);
  assert.equal(tidy(raw({ name: 'Громадське радіо' })).name, 'Громадське радіо');
  assert.equal(tidy(raw({ name: 'IBIZA CHILLOUT LOUNGE - Ambient, Deep House' })).name, 'IBIZA CHILLOUT LOUNGE');
  assert.equal(tidy(raw({ name: 'KEXP: The greatest radio station in the world' })).name, 'KEXP');
  assert.equal(tidy(raw({ name: 'LRT Opus', countrycode: 'LT' })), null);
});
test('every sash can be drawn', async () => {
  const { weave } = await import('../src/scripts/weave.js');
  const canvas = { getContext: () => ({ fillRect() {} }) };
  for (let i = 0; i < 400; i++) assert.ok(weave(canvas, 'w-' + i * 7919, '#000', '#fff', 1, 80).H);
});
