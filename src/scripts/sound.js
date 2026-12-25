// Plays the station straight from its own address. Static covers the gap while it connects.
const audio = new Audio(); audio.preload = 'none';
let ctx, hiss, hls, run = 0, volume = 0.8, wait, guard;
export let on = false;
export const position = () => audio.currentTime;
const heard = new Set();
export const onState = (f) => heard.add(f);
const say = (s) => heard.forEach((f) => f(s));

function noise(level) {
  if (!ctx) return;
  hiss.gain.setTargetAtTime(level * volume * 0.09, ctx.currentTime, 0.07);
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
  }
  ctx.resume();
}
function drop() {
  clearTimeout(guard); hls?.destroy(); hls = null;
  audio.pause(); audio.removeAttribute('src'); audio.load();
}
async function attempt(s, i, mine) {
  if (mine !== run) return;
  if (i >= s.streams.length) { drop(); noise(0); on = false; say('dead'); return; }
  drop();
  const url = s.streams[i];
  let done = false;
  const fail = () => { if (!done && mine === run) { done = true; attempt(s, i + 1, mine); } };
  guard = setTimeout(fail, 9000);
  audio.onerror = fail;
  audio.onplaying = () => { if (mine === run) { done = true; clearTimeout(guard); noise(0); say('live'); } };
  audio.onwaiting = () => { if (mine === run) { say('load'); noise(0.5); } };
  if ((s.hls || url.includes('.m3u8')) && !audio.canPlayType('application/vnd.apple.mpegurl')) {
    const { default: Hls } = await import('hls.js/light');
    if (mine !== run) return;
    hls = new Hls(); hls.on(Hls.Events.ERROR, (_, e) => e.fatal && fail());
    hls.loadSource(url); hls.attachMedia(audio);
  } else audio.src = url;
  audio.play().catch((e) => {
    if (mine !== run || e.name === 'AbortError') return;
    if (e.name === 'NotAllowedError') { stop(); return; }
    fail();
  });
}
export function play(s, later = 0) {
  wake(); on = true; const mine = ++run;
  clearTimeout(wait); clearTimeout(guard); noise(1); say('load');
  if (later) { audio.muted = true; wait = setTimeout(() => { audio.muted = false; attempt(s, 0, mine); }, later); }
  else { audio.muted = false; attempt(s, 0, mine); }
}
export function stop() { run++; on = false; clearTimeout(wait); drop(); noise(0); say('off'); }
export function detune(x) { if (!on) return; noise(x * 0.7); audio.volume = volume * (1 - x); }
export function setVolume(v) { volume = v; audio.volume = v; }
