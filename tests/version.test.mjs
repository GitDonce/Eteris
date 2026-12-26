import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shell } from '../src/scripts/version.js';
const L = { pc: '1.2.0', android: 5 }, pc = (v) => shell({ ua: `Mozilla/5.0 (X11) AppleWebKit/537.36 (KHTML, like Gecko) Eteris/${v} Chrome/156.0.0.0 Electron/45.8.2 Safari/537.36` }, L);
const ref = 'android-app://io.github.rolledbytwo.eteris/';
test('computer app: only an older one is old', () => {
  assert.deepEqual(['1.0.0', '1.1.9', '1.2.0', '1.10.0', '2.0.0'].map((v) => pc(v).old), [true, true, false, false, false]);
  assert.equal(pc('1.0.0').app, 'pc');
});
test('a browser is no app', () => {
  assert.deepEqual(shell({ ua: 'Mozilla/5.0 Chrome/156.0.0.0 Safari/537.36' }, L), { app: '', old: false });
  assert.equal(shell({ referrer: 'android-app://com.reddit.frontpage/' }, L).app, '');
  assert.equal(shell({ referrer: ref.replace('eteris/', 'eteris2/') }, L).app, '');
});
test('Android app: by its number, and the first ones, which were a Chrome window, are always old', () => {
  const at = (n) => shell({ ua: `Mozilla/5.0 (Linux; Android 17; Pixel 11; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/156.0.0.0 Mobile Safari/537.36 EterisAndroid/${n}` }, L);
  assert.deepEqual([4, 5, 10].map((n) => at(n).old), [true, false, false]); assert.equal(at(5).app, 'android');
  assert.deepEqual(shell({ referrer: ref }, L), { app: 'android', old: true });
});
test('the numbers match the files offered', () => {
  const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), apps = JSON.parse(read('src/data/apps.json'));
  assert.ok(apps.from.endsWith(`/apps-${apps.now.pc}/`));
  assert.equal(apps.now.android, +/versionCode (\d+)/.exec(read('android/app/build.gradle'))[1]);
});
