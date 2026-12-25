// Plays the station straight from its own address. Static covers the gap while it connects.
// Two players: the plain one works with every station. The tuned one runs through the equalizer,
// which browsers allow only where the station's server permits it, so it is used only when needed.
const plain = new Audio(), tuned = new Audio(); plain.preload = tuned.preload = 'none'; tuned.crossOrigin = 'anonymous';
let audio = plain, ctx, hiss, chain, hls, now, run = 0, volume = 0.8, wait, guard;
export let on = false;
export const position = () => audio.currentTime;
const heard = new Set();
export const onState = (f) => heard.add(f);
const say = (s) => heard.forEach((f) => f(s));

/* Equalizer */
const HZ = [70, 250, 1000, 3500, 10000], refused = new Set();
let fx = { gains: [0, 0, 0, 0, 0], even: false, hiss: true };
const shaped = () => fx.even || fx.gains.some(Boolean);
export const tunable = (s) => !s.fixed && !refused.has(s.id);
export function setFx(next) {
  fx = { ...fx, ...next }; shape();
  if (on && now && audio === plain && shaped() && tunable(now)) play(now);
}
function shape() {
  if (!chain) return;
  const to = (p, v) => p.setTargetAtTime(v, ctx.currentTime, 0.04);
  chain.bands.forEach((b, i) => to(b.gain, fx.gains[i]));
  to(chain.pre.gain, 10 ** (-Math.max(0, ...fx.gains) / 20)); // room for what is raised, so it never crackles
  to(chain.dry.gain, fx.even ? 0 : 1); to(chain.wet.gain, fx.even ? 0.8 : 0);
}
function build() {
  if (chain) return;
  const pre = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), press = ctx.createDynamicsCompressor();
  const bands = HZ.map((hz, i) => { const f = ctx.createBiquadFilter(); f.type = i === 0 ? 'lowshelf' : i === 4 ? 'highshelf' : 'peaking'; f.frequency.value = hz; f.Q.value = 0.9; return f; });
  press.threshold.value = -32; press.knee.value = 24; press.ratio.value = 5; press.attack.value = 0.01; press.release.value = 0.35;
  const last = [pre, ...bands].reduce((a, b) => a.connect(b), ctx.createMediaElementSource(tuned));
  last.connect(dry).connect(ctx.destination); last.connect(press).connect(wet).connect(ctx.destination);
  wet.gain.value = 0; chain = { pre, bands, dry, wet }; shape();
}

function noise(level) {
  if (!ctx) return;
  hiss.gain.setTargetAtTime(fx.hiss ? level * volume * 0.09 : 0, ctx.currentTime, 0.07);
}
function wake() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.5;
    hiss = ctx.createGain(); hiss.gain.value = 0;
    src.connect(f).connect(hiss).connect(ctx.destination); src.start();
    document.addEventListener('visibilitychange', () => { if (on && !document.hidden) ctx.resume(); });
  }
  ctx.resume();
}
function drop() {
  clearTimeout(guard); hls?.destroy(); hls = null;
  for (const a of [plain, tuned]) if (a.hasAttribute('src')) { a.pause(); a.removeAttribute('src'); a.load(); }
}
async function attempt(s, i, mine, bare = false) {
  if (mine !== run) return;
  if (i >= s.streams.length) { drop(); noise(0); on = false; say('dead'); return; }
  drop();
  const url = s.streams[i], tune = !bare && shaped() && tunable(s);
  if (tune) build();
  const me = audio = tune ? tuned : plain; me.muted = false; me.volume = volume;
  let done = false;
  const next = (...a) => { if (!done && mine === run) { done = true; attempt(s, ...a); } };
  const fail = () => next(i + 1, mine), retry = () => (tune ? next(i, mine, true) : fail()); // a refused equalizer still leaves the plain way
  guard = setTimeout(fail, 9000);
  me.onerror = retry;
  me.onplaying = () => { if (mine === run && audio === me) { done = true; clearTimeout(guard); noise(0); if (bare) refused.add(s.id); say('live'); } };
  me.onwaiting = () => { if (mine === run && audio === me) { say('load'); noise(0.5); } };
  if ((s.hls || url.includes('.m3u8')) && (tune || !me.canPlayType('application/vnd.apple.mpegurl'))) {
    const { default: Hls } = await import('hls.js/light');
    if (mine !== run || done) return;
    if (!Hls.isSupported()) { retry(); return; }
    hls = new Hls(); hls.on(Hls.Events.ERROR, (_, e) => e.fatal && fail());
    hls.loadSource(url); hls.attachMedia(me);
  } else me.src = url;
  me.play().catch((e) => {
    if (mine !== run || done || e.name === 'AbortError') return;
    if (e.name === 'NotAllowedError' && !tune) { stop(); return; }
    retry();
  });
}
export function play(s, later = 0) {
  wake(); on = true; now = s; const mine = ++run;
  clearTimeout(wait); clearTimeout(guard); noise(1); say('load');
  if (later) { audio.muted = true; wait = setTimeout(() => attempt(s, 0, mine), later); }
  else attempt(s, 0, mine);
}
export function stop() { run++; on = false; clearTimeout(wait); drop(); noise(0); say('off'); }
export function detune(x) { if (!on) return; noise(x * 0.7); audio.volume = volume * (1 - x); }
export function setVolume(v) { volume = v; audio.volume = v; }
