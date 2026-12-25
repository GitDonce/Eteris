import test from 'node:test';
import assert from 'node:assert/strict';
import { talks } from '../src/data/genres.js';
const r = (name, tags) => ({ name, tags, countrycode: 'DE' });
test('news and talk stations are told apart from music ones', () => {
  assert.equal(talks(r('Deutschlandfunk', 'information,news,culture')), true);
  assert.equal(talks(r('Sports Talk 101', 'sports,talk')), true);
  assert.equal(talks(r('SWR3', 'news,pop,rock')), false);
  assert.equal(talks(r('Rock Antenne', 'rock')), false);
  assert.equal(talks(r('Some station', '')), false);
});
