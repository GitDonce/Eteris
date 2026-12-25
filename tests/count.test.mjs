import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { hostname: 'rolledbytwo.github.io' };
Object.defineProperty(globalThis, 'navigator', { value: { webdriver: false }, configurable: true });
const { played } = await import('../src/scripts/count.js');
const box = {}, keep = { get: (k) => box[k], set: (k, v) => { box[k] = v; } }, rest = () => new Promise((r) => setTimeout(r, 0));
let sent = [], ok = true; globalThis.fetch = async (u) => { sent.push(u.split('=')[1]); if (ok === null) throw new Error('blocked'); return { ok }; };
const listen = async (id, sec, day = 'd1') => { for (let i = 0; i < sec; i += 5) { played(id, 5, keep, day, 'x'); await rest(); } };
test('a station counts after a minute, once a day, and never as another one', async () => {
  await listen('rc', 50); await listen('zip', 55); assert.deepEqual(sent, []);
  await listen('zip', 300); assert.deepEqual(sent, ['zip']);
  await listen('rc', 65); await listen('zip', 90); assert.deepEqual(sent, ['zip', 'rc']);
  await listen('gold', 1); await listen('zip', 65, 'd2'); assert.deepEqual(sent, ['zip', 'rc', 'zip']);
});
test('one that did not get through is tried again', async () => {
  sent = []; ok = null; await listen('m1', 60, 'd3'); ok = false; await listen('m1', 60, 'd3'); assert.deepEqual(sent, ['m1', 'm1']);
  ok = true; await listen('m1', 200, 'd3'); assert.deepEqual(sent, ['m1', 'm1', 'm1']);
});
