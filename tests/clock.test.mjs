import test from 'node:test';
import assert from 'node:assert/strict';
import { clock } from '../src/scripts/cast.js';
let t = 1e12; const now = () => t, pass = (s) => { t += s * 1000; };
const shelf = () => { let w = null; return { get: () => w, set: (x) => { w = x; } }; };
test('time is kept through pauses and a page that wakes up rarely', () => {
  const c = clock(shelf(), now); c.start('a'); pass(58); c.halt(); assert.equal(c.total(), 58); pass(100); assert.equal(c.total(), 58);
  c.start('b'); pass(60); assert.equal(c.total(), 118); pass(7); c.halt(); c.halt(); assert.equal(c.total(), 125);
});
test('two tabs share one device', () => {
  const s = shelf(), a = clock(s, now), b = clock(s, now); a.start('x'); b.start('x');
  for (let i = 0; i < 10; i++) { pass(3); a.total(); pass(2); b.total(); }
  a.halt(); b.halt(); assert.equal(a.total() + b.total(), 50);
});
test('a closed page learns what it missed, but not after a pause or for something else', () => {
  const s = shelf(), a = clock(s, now); a.start('x'); pass(20); a.total(); pass(3000);
  assert.equal(clock(s, now).missed('x'), 3000); assert.equal(clock(s, now).missed('y'), 0);
  a.halt(); pass(50); assert.equal(clock(s, now).missed('x'), 0);
});
test('a night asleep counts only if the device still plays afterwards', () => {
  const off = clock(shelf(), now); off.start('x'); pass(10); off.total(); pass(8 * 3600); assert.equal(off.total(), 10); pass(3); off.halt(); assert.equal(off.total(), 13);
  const on = clock(shelf(), now); on.start('x'); pass(3600); on.total(); for (let i = 0; i < 15; i++) { pass(5); on.total(); } assert.equal(on.total(), 3675);
});
