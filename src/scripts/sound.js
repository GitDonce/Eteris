// Plays the station straight from its own address. Static covers the gap while it connects.
// Two players: the plain one works with every station. The tuned one runs through the equalizer,
// which browsers allow only where the station's server permits it, so it is used only when needed.
const plain = new Audio(), tuned = new Audio(); plain.preload = tuned.preload = 'none'; tuned.crossOrigin = 'anonymous';
let audio = plain, ctx, hiss, chain, hls, now, run = 0, volume = 0.8;
export let on = false, blocked = false; // blocked: the browser wants a touch before any sound
// Seconds that really sounded. The player's own clock would also count a jump, as after a computer wakes up and skips to now.
function sounded() {
  const p = audio.played; let sum = 0; for (let i = 0; i < p.length; i++) sum += p.end(i) - p.start(i);
  const late = p.length ? audio.currentTime - p.end(p.length - 1) : 0; // the list runs a moment behind
  return late > 0 && late < 1 ? sum + late : sum;
}
export const position = () => (away ? away.position() : sounded());
// A Chromecast can take over. Then this file only passes the wishes on, and tells what the device says.
let away = null;
export function lend(to) { run++; on = lost = blocked = false; calm('wait', 'hush'); drop(); noise(0); away = to; }
export function told(s) { if (!away) return; on = s === 'live' || s === 'load'; say(s); }
const heard = new Set();
export const onState = (f) => heard.add(f);
const say = (s) => heard.forEach((f) => f(s));
// TVs are slow, claim formats they cannot play, and press play or pause on a player by themselves.
let tv = false; export const onTv = () => { tv = true; };
export let outside = 0; // when something other than this site last paused it
export let why = ''; // what went wrong last, for the TV screen
let stopped = 0, ready = null; // a station held back by the browser, already loading so the first touch is heard at once

/* Equalizer */
const HZ = [70, 250, 1000, 3500, 10000], refused = new Set();
let fx = { gains: [0, 0, 0, 0, 0], even: false, hiss: true };
const shaped = () => fx.even || fx.gains.some(Boolean);
export const tunable = (s) => !s.fixed && !refused.has(s.id);
export function setFx(next) {
  fx = { ...fx, ...next }; shape();
  if (!away && on && now && audio === plain && shaped() && tunable(now)) play(now);
}
function shape() {
  if (!chain) return;
  const to = (p, v) => p.setTargetAtTime(v, ctx.currentTime, 0.04);
  chain.bands.forEach((b, i) => to(b.gain, fx.gains[i]));
  to(chain.pre.gain, 10 ** (-Math.max(0, ...fx.gains) / 20)); // room for what is raised, so it never crackles
  to(chain.dry.gain, fx.even ? 0 : 1); to(chain.wet.gain, fx.even ? 0.8 : 0);
}
function build() {
  if (chain) return; wake();
  const pre = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), press = ctx.createDynamicsCompressor();
  const bands = HZ.map((hz, i) => { const f = ctx.createBiquadFilter(); f.type = i === 0 ? 'lowshelf' : i === 4 ? 'highshelf' : 'peaking'; f.frequency.value = hz; f.Q.value = 0.9; return f; });
  press.threshold.value = -32; press.knee.value = 24; press.ratio.value = 5; press.attack.value = 0.01; press.release.value = 0.35;
  const last = [pre, ...bands].reduce((a, b) => a.connect(b), ctx.createMediaElementSource(tuned));
  last.connect(dry).connect(ctx.destination); last.connect(press).connect(wet).connect(ctx.destination);
  wet.gain.value = 0; chain = { pre, bands, dry, wet }; shape();
}

// In the Android app a phone lies in a pocket for hours. What makes the static and the equalizer keeps the sound output busy even when silent, so there it rests when neither is needed.
const pocket = !!window.EterisApp, idle = () => pocket && (!on || audio === plain);
function noise(level) {
  if (!ctx) return;
  if (pocket) { if (level) { calm('idle'); ctx.resume(); } else later('idle', () => { if (idle()) ctx.suspend(); }, 1500); }
  hiss.gain.setTargetAtTime(fx.hiss ? level * volume * 0.09 : 0, ctx.currentTime, 0.07);
}
function wake() {
  if (tv && !shaped()) return; // some TVs have room for one sound at a time, so no hiss there
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.5;
    hiss = ctx.createGain(); hiss.gain.value = 0;
    src.connect(f).connect(hiss).connect(ctx.destination); src.start();
    addEventListener('pointerdown', () => { if (on && ctx.state !== 'running' && !idle()) ctx.resume(); });
    document.addEventListener('visibilitychange', () => { if (on && !document.hidden && !idle()) ctx.resume(); });
  }
  ctx.resume();
}
const timers = {};
const later = (k, f, ms) => { clearTimeout(timers[k]); timers[k] = setTimeout(f, ms); };
const calm = (...ks) => ks.forEach((k) => clearTimeout(timers[k]));
// The player about to be used again keeps its place: letting go of it would also let go of the car's or phone's media buttons.
function drop(keep) {
  calm('guard', 'stall', 'again', 'held', 'ready'); hls?.destroy(); hls = null; ready = null;
  for (const a of [plain, tuned]) {
    a.onerror = a.onplaying = a.onwaiting = a.onended = a.onpause = a.ontimeupdate = null;
    if (!a.hasAttribute('src')) continue;
    a.pause(); if (a !== keep) { a.removeAttribute('src'); a.load(); }
  }
}
// A station that was playing and fell silent (a tunnel, a weak signal) is called again until it answers.
export let lost = false;
let lived = false, since = 0, tries = 0, liveAt = 0;
function relink(s, mine) {
  if (mine !== run) return;
  if (!lost) { lost = true; since = Date.now(); if (since - liveAt > 10000) tries = 0; noise(0.5); later('hush', () => noise(0), 4000); }
  if (Date.now() - since > 15 * 60000) { lost = false; drop(); noise(0); on = false; say('dead'); return; }
  say('load'); later('again', () => attempt(s, 0, mine), Math.min(400 * 2 ** tries++, 5000));
}
addEventListener('online', () => { if (on && lost) { tries = 0; attempt(now, 0, ++run); } });
// Every way to play a station: each address, and for playlists both the browser's own player and ours.
function ways(s) {
  return s.streams.flatMap((url, n) => {
    if (!(s.hls && n === 0) && !/\.m3u8/i.test(url)) return [{ url }];
    const own = { url, list: true }, lib = { url, list: true, lib: true };
    return !plain.canPlayType('application/vnd.apple.mpegurl') ? [lib] : tv ? [lib, own] : [own, lib];
  });
}
async function attempt(s, i, mine, bare = false) {
  if (mine !== run) return;
  const way = ways(s)[i];
  if (!way) { if (lived) { relink(s, mine); return; } drop(); noise(0); on = false; say('dead'); return; }
  const { url } = way, tune = !bare && shaped() && tunable(s);
  if (tune) build();
  const hot = !tune && ready?.s === s && ready.i === i;
  const me = audio = tune ? tuned : plain; if (hot) { ready = null; calm('ready'); } else drop(me);
  me.muted = false; me.volume = volume;
  let done = false; // true once this address played or was given up
  const mind = (f) => () => { if (mine === run && audio === me) f(); };
  const next = (...a) => { if (!done && mine === run) { done = true; attempt(s, ...a); } };
  const fail = () => { why = me.error ? `${me.error.code}` : why || 'x'; next(i + 1, mine); }, retry = () => (tune ? next(i, mine, true) : fail()); // a refused equalizer still leaves the plain way
  const broke = (first) => mind(() => (done ? relink(s, mine) : first()));
  later('guard', () => { why = 'slow'; fail(); }, tv ? 16000 : 9000);
  me.onerror = broke(retry); me.onended = broke(fail);
  const plays = () => { done = lived = true; lost = false; liveAt = Date.now(); calm('guard', 'stall', 'hush'); noise(0); if (bare) refused.add(s.id); why = ''; say('live'); };
  me.onplaying = mind(plays);
  // Some TVs never say that it plays. The moving clock does.
  let from = null, dry = false; me.ontimeupdate = mind(() => { if (me.paused) return; from ??= me.currentTime; if ((!done || dry) && me.currentTime > from + 0.4) { dry = false; plays(); } });
  me.onwaiting = mind(() => { say('load'); noise(0.5); dry = true; from = me.currentTime; if (done) later('stall', () => relink(s, mine), tv ? 15000 : 8000); });
  // Paused from outside, by a phone call for example. If the system resumes it, onplaying says so.
  me.onpause = mind(() => { if (done && !me.ended && !me.error) { calm('stall'); noise(0); outside = Date.now(); say('off'); } });
  if (hot) { /* loading since before the touch */ }
  else if (way.list && (tune || way.lib)) {
    const { default: Hls } = await import('hls.js/light').catch(() => ({}));
    if (mine !== run || done) return;
    if (!Hls) { fail(); return; }
    if (!Hls.isSupported()) { retry(); return; }
    hls = new Hls(); hls.on(Hls.Events.ERROR, (_, e) => { if (e.fatal) { why = e.details; broke(fail)(); } });
    hls.loadSource(url); hls.attachMedia(me);
  } else me.src = url;
  me.play().catch((e) => {
    if (mine !== run || done || e.name === 'AbortError') return;
    if (e.name === 'NotAllowedError' && !tune) { hold(me, s, i); return; }
    retry();
  });
}
// The browser wants a touch first. Loading needs no permission, so the station waits at the door.
function hold(me, s, i) {
  run++; on = lost = false; blocked = true; calm('wait', 'guard', 'stall', 'again', 'hush'); noise(0);
  me.onerror = me.onplaying = me.onwaiting = me.onended = me.onpause = me.ontimeupdate = null;
  me.preload = 'auto'; ready = { s, i }; later('ready', () => drop(), 45000); // older than that would be old news
  say('off');
}
// patient: keep calling even if the first try fails, as when a car starts before its internet does.
export function play(s, wait = 0, patient = false) {
  if (away) { on = true; now = s; say('load'); later('wait', () => away?.play(s), wait ? 400 : 0); return; }
  wake(); on = true; blocked = false; now = s; lived = patient; lost = false; tries = 0; why = ''; const mine = ++run, at = ready?.s === s ? ready.i : 0;
  calm('wait', 'guard', 'stall', 'again', 'hush', 'held'); noise(1); say('load');
  if (wait) { audio.volume = 0; later('wait', () => attempt(s, at, mine), wait); }
  else attempt(s, at, mine);
}
// hold: silent but not let go, so the play button on a steering wheel or headset can start it again.
export function stop(hold) {
  if (away) { on = false; calm('wait'); away.stop(); say('off'); return; }
  run++; on = lost = false; stopped = Date.now(); calm('wait', 'guard', 'stall', 'again', 'hush'); noise(0);
  if (hold) { plain.pause(); tuned.pause(); hls?.stopLoad(); later('held', () => drop(), 30 * 60000); }
  say('off'); if (!hold) drop(); // told first, while the time played can still be read
}
export function detune(x) { if (!on || away) return; noise(x * 0.7); audio.volume = volume * (1 - x); }
export function setVolume(v) { if (away) { away.volume(v); return; } volume = v; audio.volume = v; }
// A TV or car may press play on the silent player itself. Right after a stop that is the same button heard twice,
// later on it is someone asking for the radio, which should then be live and not a leftover from before.
let onAsk = null; export const asked = (f) => { onAsk = f; };
for (const a of [plain, tuned]) a.addEventListener('play', () => { if (on || blocked) return; a.pause(); if (Date.now() - stopped > 700) onAsk?.(); });
