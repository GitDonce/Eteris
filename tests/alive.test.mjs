import test from 'node:test';
import assert from 'node:assert/strict';
import { due, filled, worth } from '../src/scripts/alive.js';
const MIN = 60000;

test('the purse of tests never holds more than eight and fills one by one', () => {
  assert.equal(filled({ left: 0, at: 0 }, 10000), 1);
  assert.equal(filled({ left: 0, at: 0 }, 1e9), 8);
  assert.equal(filled({ left: 3, at: 50000 }, 0), 3); // a clock set back gives nothing
});
test('the same answer again makes the next question wait longer, up to a limit', () => {
  assert.deepEqual([0, 1, 2, 9].map((n) => due({ ok: true, at: 0, n }) / MIN), [10, 20, 40, 80]);
  assert.deepEqual([0, 1, 2, 9].map((n) => due({ ok: false, at: 0, n }) / MIN), [2, 4, 8, 20]);
});
test('near and doubtful rows come first, known ones wait their turn', () => {
  assert.equal(worth(1, { ok: true, at: 0, n: 0 }, false, MIN), 0);
  assert.ok(worth(1, null, false, 0) > worth(0.5, null, false, 0));
  assert.ok(worth(0.6, null, true, 0) > worth(1, null, false, 0));
  assert.ok(worth(1, { ok: false, at: 0, n: 0 }, false, 3 * MIN) > worth(1, { ok: true, at: 0, n: 0 }, false, 11 * MIN));
});
