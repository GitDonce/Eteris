import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSong, streamTitle } from '../src/data/icy.js';
test('extra fields after the title are left out', () => {
  assert.equal(streamTitle("StreamTitle='Vize - Stars';json='{}';"), 'Vize - Stars');
  assert.equal(streamTitle("StreamTitle='A - Don't Stop';StreamUrl='x';"), "A - Don't Stop");
  assert.equal(streamTitle("StreamTitle='A - B';\0\0"), 'A - B');
});
test('stars at the end are dropped and web addresses are not songs', () => {
  assert.deepEqual(parseSong("Meghan Trainor - I'll Be Home****"), { artist: 'Meghan Trainor', title: "I'll Be Home" });
  assert.equal(parseSong('chillhouse-live.com/podcast - Apple Podcasts'), null);
  assert.equal(parseSong('will.i.am - Scream & Shout').title, 'Scream & Shout');
});
test('a station naming itself is not a song', () => {
  assert.equal(parseSong('Adomas Neringa FM - Dancing In The Sun', 'Neringa FM'), null);
  assert.equal(parseSong('Queen - Innuendo', 'Rock FM').artist, 'Queen');
});
