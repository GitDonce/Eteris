import test from 'node:test';
import assert from 'node:assert/strict';
import { Lists, merge } from '../worker/lists.mjs';
import worker from '../worker/songs.mjs';
export function boxes() {
  const all = new Map(), writes = { n: 0 };
  const make = () => { const m = new Map(); return new Lists({ storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { writes.n++; m.set(k, structuredClone(v)); }, setAlarm: async () => {}, deleteAlarm: async () => {}, deleteAll: async () => m.clear() } }); };
  return { writes, env: { LISTS: { idFromName: (x) => x, get: (id) => ({ fetch: (u, o) => { if (!all.has(id)) all.set(id, make()); return all.get(id).fetch(new Request(u, o)); } }) } } };
}
let ip = 0; const HOME = 'https://rolledbytwo.github.io', K = (c) => c.repeat(22);
const talk = (env, who = String(ip++)) => async (path, body, origin = HOME, method = 'POST') => { const r = await worker.fetch(new Request('https://h' + path, { method, headers: { origin, 'cf-connecting-ip': who }, ...(method === 'POST' ? { body: JSON.stringify(body) } : {}) }), env); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
const on = (r) => Object.entries(r.favs).filter(([, x]) => x[0]).map(([id]) => id).sort();

test('the later word wins, heart by heart', () => {
  assert.deepEqual(merge({ m1: [1, 5], rc: [1, 5] }, { m1: [0, 9], rc: [0, 3], zip: [1, 4] }, 100), { m1: [0, 9], rc: [1, 5], zip: [1, 4] });
  assert.deepEqual(merge({}, { m1: [1, 999] }, 100), { m1: [1, 100] }); // a clock ahead
  assert.deepEqual(merge({}, { '<b>': [1, 1], m1: 'x', constructor: [1, 1, 1], rc: [1, 'x'] }, 100), { constructor: [1, 1] });
  assert.equal(Object.keys(merge({}, Object.fromEntries(Array.from({ length: 900 }, (_, i) => ['s' + i, [1, i]])), 1000)).length, 400);
});
test('two devices keep one list, and nothing is written for nothing', async () => {
  const { env, writes } = boxes(), a = talk(env), b = talk(env);
  await a('/list/' + K('a'), { favs: { m1: [1, 10] }, me: 'phone1' }); let r = await b('/list/' + K('a'), { favs: { rc: [1, 11] }, me: 'pc0001' });
  assert.deepEqual(on(r), ['m1', 'rc']); assert.equal(r.n, 2);
  await b('/list/' + K('a'), { favs: { m1: [0, 12] }, me: 'pc0001' }); r = await a('/list/' + K('a'), { favs: { m1: [1, 10] }, me: 'phone1' }); assert.deepEqual(on(r), ['rc']);
  const n = writes.n; await a('/list/' + K('a'), { favs: { m1: [1, 10] }, me: 'phone1' }); assert.equal(writes.n, n);
  r = await b('/list/' + K('a'), { me: 'pc0001', leave: true }); assert.equal(r.n, 1); r = await a('/list/' + K('a'), { me: 'phone1', leave: true }); assert.equal(r.n, 0);
  assert.deepEqual(on(await a('/list/' + K('a'), {})), []); // the last one out leaves nothing behind
});
test('two lists become one, and old keys lead to it', async () => {
  const { env } = boxes(), a = talk(env);
  await a('/list/' + K('a'), { favs: { m1: [1, 1] }, me: 'phone1' }); await a('/list/' + K('b'), { favs: { rc: [1, 1] }, me: 'pc0001' });
  assert.deepEqual(on(await a('/list/' + K('b'), { into: K('a'), me: 'phone1' })), ['m1', 'rc']);
  assert.equal((await a('/list/' + K('b'), { me: 'pc0001' })).to, K('a'));
  assert.equal((await a('/list/' + K('a'), { into: K('b') })).to, K('a')); // never in a circle
  assert.deepEqual(on(await a('/list/' + K('a'), {})), ['m1', 'rc']);
  assert.equal((await a('/list/' + K('a'), { into: K('a') })).status, 400);
});
test('a short code stands for a key', async () => {
  const { env } = boxes(), a = talk(env), b = talk(env); const { code } = await a('/code', { key: K('a') });
  assert.match(code, /^[2-9A-Z]{6}$/); assert.equal((await b('/code', { code })).key, K('a'));
  assert.equal((await b('/code', { code: 'ZZZZZZ' })).status, 404); assert.equal((await b('/code', { code: '../a' })).status, 404);
  let last; for (let i = 0; i < 12; i++) last = await b('/code', { code }); assert.equal(last.status, 404); // no guessing through them
});
test('only the site and the add-on may ask', async () => {
  const { env } = boxes(), a = talk(env);
  assert.equal((await a('/list/' + K('a'), {}, 'https://example.com')).status, 400); assert.equal((await a('/list/' + K('a'), {}, HOME, 'GET')).status, 400); assert.equal((await a('/list/short', {})).status, 400);
  assert.equal((await a('/list/' + K('a'), {}, 'chrome-extension://abc')).status, 200);
  const c = talk(env); let last; for (let i = 0; i < 70; i++) last = await c('/list/' + K('a'), {}); assert.equal(last.status, 429);
});
