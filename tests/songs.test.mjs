import test from 'node:test';
import assert from 'node:assert/strict';
import { decode, streamTitle, parseSong, readIcy, watcher } from '../src/data/icy.js';
import stations from '../src/data/stations.json' with { type: 'json' };

test('titles with apostrophes survive', () => {
  assert.equal(streamTitle("StreamTitle='FUN LOVIN' CRIMINALS - We Have';StreamUrl='';\0"), "FUN LOVIN' CRIMINALS - We Have");
  assert.equal(streamTitle("StreamTitle='\uFEFFStand Up';"), 'Stand Up');
  assert.equal(streamTitle("StreamTitle='';\0"), null);
});
test('songs are told apart from jingles', () => {
  assert.deepEqual(parseSong('IEVA VERI - VEJAI GALVOJ'), { artist: 'Ieva Veri', title: 'Vejai Galvoj' });
  assert.deepEqual(parseSong('ATRIP  -  Patchouli'), { artist: 'Atrip', title: 'Patchouli' });
  assert.equal(parseSong('M1', 'M-1'), null);
  assert.equal(parseSong('Dabar geriausi vakarai'), null);
  assert.equal(parseSong('M-1 - Geriausi hitai', 'M-1'), null);
});
test('Lithuanian letters in both encodings', () => {
  assert.equal(decode(new TextEncoder().encode('Žąsis')), 'Žąsis');
  assert.equal(decode(new Uint8Array([0xde, 0xe0, 0x73, 0x69, 0x73])), 'Žąsis');
});
test('metadata is found when it arrives in small pieces', async () => {
  const meta = new TextEncoder().encode("StreamTitle='A - B';".padEnd(32, '\0'));
  const all = new Uint8Array([...new Uint8Array(100), 2, ...meta, 9, 9]);
  const get = async () => new Response(new ReadableStream({ start(c) {
    for (let i = 0; i < all.length; i += 7) c.enqueue(all.slice(i, i + 7)); c.close(); } }), { headers: { 'icy-metaint': '100' } });
  assert.equal(await readIcy('x', get), 'A - B');
});
test('station list is sound', () => {
  assert.equal(new Set(stations.map((s) => s.id)).size, stations.length);
  for (const s of stations) {
    assert.ok(s.streams.length && s.streams.every((u) => u.startsWith('https://')), s.id);
    assert.ok(!s.streams.some((u) => /master\.m3u8/.test(u)), `${s.id} must not use LRT's studio video`);
    assert.ok(s.web || Object.keys(s.fm).length, s.id);
  }
  for (const c of ['vilnius', 'kaunas', 'klaipeda']) {
    const f = stations.map((s) => s.fm[c]).filter(Boolean);
    assert.equal(new Set(f).size, f.length, c);
  }
});
test('stuck song names are hidden', () => {
  const f = watcher(600), a = { artist: 'A', title: '1' }, b = { artist: 'B', title: '2' };
  assert.equal(f('x', a, false, 0), a); assert.equal(f('x', a, false, 500), a);
  assert.equal(f('x', a, false, 700), null); assert.equal(f('x', b, false, 800), b);
  assert.equal(f('zip', a, true, 0), null); assert.equal(f('zip', a, true, 100), null); assert.equal(f('zip', b, true, 200), b);
});
