import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// world.js is written for the bundler; give it plain Node's import and env.
const code = readFileSync(new URL('../src/scripts/world.js', import.meta.url), 'utf8')
  .replace("'../data/stations.json'", `'${new URL('../src/data/stations.json', import.meta.url)}' with { type: 'json' }`).replaceAll('import.meta.env.PUBLIC_PREVIEW', 'undefined');
const { landOf, tidy } = await import('data:text/javascript,' + encodeURIComponent(code));
const raw = (o) => ({ stationuuid: 'abc', name: 'X', countrycode: 'FR', url_resolved: 'https://a/b', tags: '', ...o });

test('countries are understood with and without Lithuanian endings', () => {
  for (const [q, c] of [['Prancūzija', 'FR'], ['prancuzijos', 'FR'], ['latvija', 'LV'], ['lenkij', 'PL'], ['Vokietija', 'DE']]) assert.equal(landOf(q), c, q);
  assert.equal(landOf('nova'), null); assert.equal(landOf('fip'), null);
});
test('foreign station names are cleaned', () => {
  assert.equal(tidy(raw({ name: 'Deutschlandfunk Nova | DLF | AAC 192k' })).name, 'Deutschlandfunk Nova');
  assert.equal(tidy(raw({ name: '\t -=Hot FM=- ' })).name, 'Hot FM=-');
  assert.equal(tidy(raw({ url_resolved: 'http://a/b' })), null);
  assert.equal(tidy(raw({ name: ' ' })), null);
});
