// Runs the app for real and checks what matters: it plays on when closed, its menu works, nothing hides under the window buttons.
// npm test. With ETERIS_APP set to a finished app, that one is tested instead of the source. The sound is made here, so no station and no counter is touched.
const { _electron } = require('playwright-core'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process');
const W = (t) => new Promise((r) => setTimeout(r, t)), SITE = process.env.ETERIS_URL || 'https://rolledbytwo.github.io/Eteris/';
let bad = 0; const ok = (name, yes) => { if (!yes) bad++; console.log((yes ? 'ok   ' : 'FAIL ') + name); };
const tone = http.createServer((q, r) => {
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(0x7fffff00, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(8000, 24); h.writeUInt32LE(16000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(0x7ffffe00, 40);
  r.writeHead(200, { 'content-type': 'audio/wav', 'access-control-allow-origin': '*' }); r.write(h); r.write(Buffer.alloc(200000)); const i = setInterval(() => r.write(Buffer.alloc(8000)), 500); q.on('close', () => clearInterval(i));
});
tone.listen(0, '127.0.0.1', async () => {
  const from = `http://127.0.0.1:${tone.address().port}/x`, data = fs.mkdtempSync(path.join(os.tmpdir(), 'eteris-'));
  const how = (more = []) => ({ executablePath: process.env.ETERIS_APP || require('electron'), args: [...(process.env.ETERIS_APP ? [] : [__dirname]), ...(process.platform === 'linux' ? ['--no-sandbox'] : []), `--user-data-dir=${data}`, ...more], env: { ...process.env, ETERIS_TEST: '1', ETERIS_URL: SITE } });
  const app = await _electron.launch(how()), page = await app.firstWindow(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.route((u) => u.origin !== new URL(SITE).origin, (r) => r.request().resourceType() === 'media' ? r.continue().catch(() => {}) : r.abort());
  await page.addInitScript((from) => { const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src'); Object.defineProperty(HTMLMediaElement.prototype, 'src', { configurable: true, get: d.get, set() { d.set.call(this, from); window.ME = this; } }); }, from);
  await page.goto(SITE + '#rc'); await page.reload(); await W(5000);
  const win = (f, x) => app.evaluate(({ BrowserWindow }, [f, x]) => { const w = BrowserWindow.getAllWindows()[0]; return w[f](...(x ? [x] : [])); }, [f, x]);
  const sound = () => page.evaluate(() => [document.body.dataset.sound, window.ME?.currentTime ?? 0, location.hash]);
  // Counted from the end, as the top line comes and goes with the station and Stop turns into Play.
  const press = (back) => app.evaluate((_, n) => globalThis.eteris.menu().items.filter((i) => i.label).at(n).click(), back);
  const labels = await app.evaluate(() => globalThis.eteris.state().menu); console.log('     ' + labels.join(' | '));
  const a = await sound(); ok(`plays by itself (${a[0]})`, a[0] === 'live' && await win('isVisible'));
  await win('close'); await W(4000); const b = await sound(); ok(`closed: hidden, and plays on (${a[1].toFixed(1)} > ${b[1].toFixed(1)} s)`, !await win('isVisible') && b[0] === 'live' && b[1] - a[1] > 3.5);
  const at = (n) => labels.indexOf('Open Eteris') + n - labels.length;
  await press(at(2)); await W(3000); const c = await sound(); ok(`next while hidden (${c[2]})`, c[2] !== b[2] && c[0] === 'live');
  await press(at(1)); await W(1500); ok('stop', (await sound())[0] === 'off'); await press(at(1)); await W(3000); ok('play', (await sound())[0] === 'live');
  const again = spawn(how().executablePath, how().args, { env: how().env, stdio: 'ignore' }), code = await Promise.race([new Promise((r) => again.on('exit', r)), W(9000).then(() => 'still running')]); await W(700); ok(`started twice: the first one shows (${code})`, code === 0 && await win('isVisible'));
  for (const [width, height] of [[1180, 760], [800, 500], [420, 760], [360, 520]]) {
    await win('setBounds', { x: 0, y: 30, width, height }); await W(700);
    const under = await page.evaluate(() => [...document.querySelectorAll('header *, .top *, #name')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.top < 33 && r.bottom > 0; }).map((e) => e.id || e.tagName));
    ok(`${width}x${height}: nothing under the window buttons ${under.slice(0, 4)}`, !under.length);
  }
  ok('the site can not reach the computer', await page.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined')); ok(`no errors ${errors}`, !errors.length);
  const gone = new Promise((r) => app.process().on('exit', () => r(true))); press(-1).catch(() => {}); ok('quit really quits', await Promise.race([gone, W(6000).then(() => false)]));
  console.log(bad ? `${bad} bad` : 'all good'); process.exit(bad ? 1 : 0);
});
setTimeout(() => { console.log('FAIL took too long'); process.exit(1); }, 100000);
