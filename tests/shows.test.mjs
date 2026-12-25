import test from 'node:test';
import assert from 'node:assert/strict';
import { onNow } from '../src/data/shows.js';
const show = (a, b, title = 'Rytas. Ved. Ona Onaitė') => ({ title, time_start: a, time_end: b });
test('the show on now, its host and the minutes left', () => {
  assert.deepEqual(onNow(show('15:05', '16:00'), '15:29'), { title: 'Rytas', host: 'Ona Onaitė', left: 31 });
  assert.equal(onNow(show('15:05', '16:00', 'Žinios'), '15:05').host, undefined);
});
test('a show past midnight', () => {
  assert.equal(onNow(show('23:00', '01:00'), '23:30').left, 90);
  assert.equal(onNow(show('23:00', '01:00'), '00:30').left, 30);
});
test('an old or unfinished line shows nothing', () => {
  assert.equal(onNow(show('15:05', '16:00'), '16:00'), null);
  assert.equal(onNow(show('15:05', '16:00'), '14:50'), null);
  assert.equal(onNow({ title: 'X' }, '10:00'), null);
});
