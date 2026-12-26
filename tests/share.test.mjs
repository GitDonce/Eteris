import test from 'node:test';
import assert from 'node:assert/strict';
import { keyIn, sharing } from '../src/scripts/share.js';
import worker from '../worker/songs.mjs';
import { Lists } from '../worker/lists.mjs';
const all = new Map(), make = () => { const m = new Map(); return new Lists({ storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, setAlarm: async () => {}, deleteAlarm: async () => {}, deleteAll: async () => m.clear() } }); };
const env = { LISTS: { idFromName: (x) => x, get: (id) => ({ fetch: (u, o) => { if (!all.has(id)) all.set(id, make()); return all.get(id).fetch(new Request(u, o)); } }) } };
let ip = 0; globalThis.fetch = (u, o) => worker.fetch(new Request(u, { ...o, headers: { origin: 'https://rolledbytwo.github.io', 'cf-connecting-ip': String(ip++) } }), env);
const wait = (t = 3) => new Promise((r) => setTimeout(r, t));
function device(...favs) {
  const m = {}, keep = { get: (k, d) => structuredClone(m[k]) ?? d, set: (k, v) => { m[k] = structuredClone(v); } }, set = new Set(favs);
  const s = sharing(keep, () => [...set], (on, off) => { on.forEach((x) => set.add(x)); off.forEach((x) => set.delete(x)); });
  return Object.assign(s, { favs: () => [...set].sort().join(), like: (id) => { const on = !set.has(id); on ? set.add(id) : set.delete(id); s.mark(id, on); } });
}
test('two devices end up the same, whichever is changed', async () => {
  const a = device('m1', 'rc'), b = device('zip'); const key = await a.open(); assert.equal(keyIn('#with=' + key), key); await wait();
  await b.join(key); await a.sync(); assert.equal(a.favs(), 'm1,rc,zip'); assert.equal(b.favs(), 'm1,rc,zip'); assert.equal(a.n, 2);
  await wait(); a.like('m1'); b.like('lietus'); await a.sync(); await b.sync(); await a.sync(); assert.equal(a.favs(), 'lietus,rc,zip'); assert.equal(b.favs(), a.favs());
});
test('copied once, they stay apart', async () => {
  const a = device('m1'), b = device('zip'); const key = await a.open(); assert.deepEqual(await b.peek(key), ['m1']); assert.equal(b.on, false); await a.sync(); assert.equal(a.n, 1); assert.equal(a.favs(), 'm1');
});
test('two pairs become four of a kind', async () => {
  const [a, b, c, d] = ['m1', 'rc', 'zip', 'lietus'].map((x) => device(x)); await b.join(await a.open()); await d.join(await c.open()); await wait();
  await a.join(await c.open()); for (const x of [b, c, d, a, b, c, d]) await x.sync();
  for (const x of [a, b, c, d]) { assert.equal(x.favs(), 'lietus,m1,rc,zip'); assert.equal(x.n, 4); }
  await c.leave(); c.like('lietus'); await a.sync(); assert.equal(a.favs(), 'lietus,m1,rc,zip'); assert.equal(a.n, 3); // whoever left keeps the stations, and changes nothing for the others
});
test('a heart touched while the answer is on its way is not lost', async () => {
  const a = device('m1'), b = device(); await b.join(await a.open()); await wait(); const p = a.sync(); a.like('zip'); await p; await a.sync(); await b.sync(); assert.equal(b.favs(), 'm1,zip');
});
test('the short code leads to the same list', async () => { const a = device('m1'), b = device(); const key = await a.open(); assert.equal(await b.find(await a.code()), key); await assert.rejects(b.find('AAAAAA')); });
