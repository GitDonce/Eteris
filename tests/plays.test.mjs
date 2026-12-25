import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Plays } from '../worker/plays.mjs';
import worker from '../worker/songs.mjs';

const box = () => {
  const db = new DatabaseSync(':memory:'), p = new Plays({ storage: { sql: { exec: (q, ...a) => { if (a.length) db.prepare(q).run(...a); else db.exec(q); } } } });
  return Object.assign(p, { see: (what) => db.prepare(`SELECT station, listeners FROM ${what}`).all().map((r) => [r.station, r.listeners]) });
};
const T = Date.now(), DAY = 864e5;
test('listeners are summed for the week and for all time', () => {
  const p = box();
  assert.ok(p.add('m1', 'M-1', 'a', T - 10 * DAY)); assert.ok(p.add('m1', 'M-1', 'b', T - 10 * DAY)); assert.ok(p.add('rc', 'RC', 'a', T)); assert.ok(p.add('rc', 'RC', 'b', T)); assert.ok(p.add('m1', 'M-1', 'c', T));
  assert.deepEqual(p.see('top_all'), [['M-1', 3], ['RC', 2]]); assert.deepEqual(p.see('top_week'), [['RC', 2], ['M-1', 1]]);
});
test('one address can not push a station up', () => {
  const p = box();
  assert.ok(p.add('m1', 'M-1', 'a', T)); assert.equal(p.add('m1', 'M-1', 'a', T + 5000), false); assert.ok(p.add('m1', 'M-1', 'a', T + 7 * 3600e3));
  let n = 0; for (let i = 0; i < 100; i++) if (p.add('x' + i, 'X', 'z', T + i)) n++;
  assert.equal(n, 40);
});
test('only the site can add, only stations, and nobody can read', async () => {
  const p = box(), env = { PLAYS: { idFromName: (x) => x, get: () => ({ fetch: (u) => p.fetch(new Request(u)) }) } };
  const ask = async (path, origin, method = 'POST') => (await worker.fetch(new Request('https://h' + path, { method, headers: { origin, 'cf-connecting-ip': '1.2.3.4' } }), env)).status;
  const home = 'https://rolledbytwo.github.io';
  assert.equal(await ask('/play?id=m1', home), 204); assert.equal(await ask('/play?id=nonsense', home), 400); assert.equal(await ask('/play?id=rc', 'https://example.com'), 400); assert.equal(await ask('/play?id=rc', home, 'GET'), 400);
  assert.equal(await ask('/top', home, 'GET'), 404);
  assert.deepEqual(p.see('plays'), [['M-1', 1]]);
});
